#!/usr/bin/env python3
"""Mirror Bij Us products and customization forms into MainItems.js."""
# Prompt: scan https://www.bijus.nl/ and mirror its menu for BijTech.
# Reason: Bij Us serves products in HTML and loads each product's choices separately.
import argparse
import json
import os
import sys
import time
from html.parser import HTMLParser
from urllib.parse import urljoin, urlsplit
# Prompt: remove the dependency and all legacy restaurant naming.
# Reason: the Bij Us scanner should use its own neutral network and progress helpers.
from scan_utils import emit, fail, fetch, download

BASE = 'https://www.bijus.nl/'

# Prompt: generate images for missing tiles.
# Reason: retain the generated croissant images across scans until Bij Us supplies product photos.
GENERATED_IMAGES = {'67': 'generated-bijus-67.png', '68': 'generated-bijus-68.png'}

# Prompt: missing images on the front page.
# Reason: use distinctive category artwork when rebuilding the menu after a scan.
CATEGORY_IMAGES = {
    'Warme broodjes': 'category-warme-broodjes.png',
    'Koude broodjes': 'category-koude-broodjes.png',
    'Zoetigheden': 'category-zoetigheden.png',
    'Frisdranken': 'category-frisdranken.png',
}

# Prompt: skip "Drankje erbij?" and "Iets zoets erbij?" from the scrape action.
# Reason: drinks and sweets are available as separate menu items and should not appear as product extras.
SKIPPED_CHOICE_GROUPS = {'drankje erbij?', 'iets zoets erbij?'}


class Products(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.products = {}
        self.current = None
        self.depth = 0

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        classes = a.get('class', '').split()
        if tag == 'div' and 'dish' in classes and a.get('data-productid'):
            key = a['data-productid']
            self.current = self.products.setdefault(key, {
                'id': key, 'name': a.get('data-productnaam', ''),
                'category': a.get('data-productcategorie', ''), 'image': ''})
            self.depth = 1
        elif self.current:
            if tag == 'div':
                self.depth += 1
            elif tag == 'img' and not self.current['image']:
                self.current['image'] = urljoin(BASE, a.get('src', ''))

    def handle_endtag(self, tag):
        if self.current and tag == 'div':
            self.depth -= 1
            if self.depth == 0:
                self.current = None


class Choices(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.groups = []
        self.select = None
        self.checkbox_groups = {}
        # Prompt: skip "Drankje erbij?" and "Iets zoets erbij?" from the scrape action.
        # Reason: the source uses a label before each group, so track that label while parsing its choices.
        self.label_div_depth = 0
        self.label_parts = None
        self.group_label = ''
        self.skip_group = False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        classes = a.get('class', '').split()
        # Prompt: skip "Drankje erbij?" and "Iets zoets erbij?" from the scrape action.
        # Reason: skip complete named groups rather than matching individual item names.
        if tag == 'div' and 'form-group-label' in classes:
            self.label_div_depth = 1
        elif tag == 'div' and self.label_div_depth:
            self.label_div_depth += 1
        elif tag == 'label' and self.label_div_depth:
            self.label_parts = []
        if tag == 'select' and 'vreterijSelectOptie' in classes and not self.skip_group:
            self.select = {'type': 'select', 'choices': []}
            self.groups.append(self.select)
        elif tag == 'option' and self.select is not None and a.get('data-naam'):
            self.select['choices'].append(a['data-naam'])
        elif tag == 'input' and a.get('type') == 'checkbox' and 'vreterijOptie' in classes and a.get('data-naam') and not self.skip_group:
            group = self.checkbox_groups.setdefault((self.group_label, a.get('data-group', '')),
                {'type': 'checkbox', 'choices': []})
            if group not in self.groups:
                self.groups.append(group)
            group['choices'].append(a['data-naam'])

    def handle_endtag(self, tag):
        if tag == 'select':
            self.select = None
        # Prompt: skip "Drankje erbij?" and "Iets zoets erbij?" from the scrape action.
        # Reason: restore normal parsing at each new group, including after an excluded group.
        elif tag == 'label' and self.label_parts is not None:
            self.group_label = ' '.join(''.join(self.label_parts).split())
            self.skip_group = self.group_label.casefold() in SKIPPED_CHOICE_GROUPS
            self.label_parts = None
        elif tag == 'div' and self.label_div_depth:
            self.label_div_depth -= 1

    # Prompt: skip "Drankje erbij?" and "Iets zoets erbij?" from the scrape action.
    # Reason: HTML labels may be split across text nodes or contain encoded spaces.
    def handle_data(self, data):
        if self.label_parts is not None:
            self.label_parts.append(data)


def build_menu(products):
    menu = {'IMG': './img/bijus-logo.png'}
    tree = {}
    for product in products:
        name, category = product['name'], product['category']
        if not name or not category:
            raise ValueError('A product has no name or category')
        # Prompt: missing images on the front page.
        # Reason: category tiles need their own artwork instead of the generic restaurant logo.
        category_image = CATEGORY_IMAGES.get(category, 'bijus-logo.png')
        category_node = menu.setdefault(category, [{'IMG': "'./img/%s'" % category_image}])[0]
        if name in category_node:
            raise ValueError('Duplicate product name in category: ' + name)
        # Prompt: generate images for missing tiles.
        # Reason: prefer an actual product photo, but use the generated image when none is available.
        image_name = (GENERATED_IMAGES.get(product['id']) if not product.get('image') else None) or 'bijus-%s.jpg' % product['id']
        category_node[name] = [{'IMG': "'./img/%s'" % image_name,
                                'OPTIONS': product['options']}]
        tree.setdefault(category, []).append({'name': name, 'optionGroups': [
            ', '.join(group['choices']) for group in product['options']]})
    return menu, [{'name': name, 'itemCount': len(items), 'items': items}
                  for name, items in tree.items()]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('url', nargs='?', default=BASE)
    parser.add_argument('--out', default='.')
    parser.add_argument('--no-images', action='store_true')
    args = parser.parse_args()
    url = urlsplit(args.url)
    if url.scheme != 'https' or url.hostname not in ('bijus.nl', 'www.bijus.nl') or url.username or url.password or url.port not in (None, 443) or url.path not in ('', '/'):
        fail('Enter https://www.bijus.nl/.')
    start = time.time()
    emit('phase_start', phase='fetch', label='Fetching Bij Us menu')
    page = Products()
    page.feed(fetch(BASE))
    products = list(page.products.values())
    if not products:
        fail('No Bij Us products found; the site may have changed.')
    emit('phase_done', phase='fetch', elapsed=round(time.time() - start, 2))
    emit('phase_start', phase='options', label='Reading product choices')
    for i, product in enumerate(products, 1):
        options = Choices()
        options.feed(fetch(urljoin(BASE, 'order/product/add/' + product['id'])))
        product['options'] = [group for group in options.groups if group['choices']]
        emit('progress', phase='options', done=i, total=len(products), detail=product['name'])
    menu, tree = build_menu(products)
    os.makedirs(args.out, exist_ok=True)
    # Prompt: generate images for missing tiles.
    # Reason: record the generated image fallback in regenerated menu files too.
    with open(os.path.join(args.out, 'MainItems.js'), 'w', encoding='utf-8') as output:
        # Prompt: skip "Drankje erbij?" and "Iets zoets erbij?" from the scrape action.
        # Reason: record why those upsell groups are omitted in the generated menu.
        output.write('// Prompt: skip "Drankje erbij?" and "Iets zoets erbij?" from the scrape action.\n// Reason: omit upsell choice groups while keeping drinks and sweets as separate products.\n// Prompt: missing images on the front page. Reason: preserve category artwork when the menu is regenerated.\n// Prompt: generate images for missing tiles. Reason: use generated croissant photos where Bij Us has no image.\n// Prompt: mirror the Bij Us menu for BijTech.\n// Reason: expose its products and independent customization choices.\nAllMainItems = ' + json.dumps(menu, ensure_ascii=False, indent='\t') + ';\n')
    emit('phase_done', phase='options', elapsed=round(time.time() - start, 2))
    emit('tree', categories=tree)
    if not args.no_images:
        imgdir = os.path.join(args.out, 'img')
        os.makedirs(imgdir, exist_ok=True)
        images = [('https://cdn.sitedish.nl/www.bijus.nl/img/logo.png', 'bijus-logo.png')]
        images += [(p['image'], 'bijus-%s.jpg' % p['id']) for p in products if p['image']]
        emit('phase_start', phase='images', label='Downloading images')
        for i, (url, filename) in enumerate(images, 1):
            try:
                download(url, os.path.join(imgdir, filename))
            except Exception as error:
                emit('warning', message='Could not download %s: %s' % (filename, error))
            emit('progress', phase='images', done=i, total=len(images), detail=filename)
        emit('phase_done', phase='images', elapsed=round(time.time() - start, 2))
    emit('summary', categories=len(tree), items=len(products),
         groups=sum(len(p['options']) for p in products), elapsed=round(time.time() - start, 2))


if __name__ == '__main__':
    main()
