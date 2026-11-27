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
from scrape_thuisbezorgd import emit, fail, fetch, download

BASE = 'https://www.bijus.nl/'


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

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        classes = a.get('class', '').split()
        if tag == 'select' and 'vreterijSelectOptie' in classes:
            self.select = {'type': 'select', 'choices': []}
            self.groups.append(self.select)
        elif tag == 'option' and self.select is not None and a.get('data-naam'):
            self.select['choices'].append(a['data-naam'])
        elif tag == 'input' and a.get('type') == 'checkbox' and 'vreterijOptie' in classes and a.get('data-naam'):
            group = self.checkbox_groups.setdefault(a.get('data-group', ''),
                {'type': 'checkbox', 'choices': []})
            if group not in self.groups:
                self.groups.append(group)
            group['choices'].append(a['data-naam'])

    def handle_endtag(self, tag):
        if tag == 'select':
            self.select = None


def build_menu(products):
    menu = {'IMG': './img/bijus-logo.png'}
    tree = {}
    for product in products:
        name, category = product['name'], product['category']
        if not name or not category:
            raise ValueError('A product has no name or category')
        category_node = menu.setdefault(category, [{'IMG': "'./img/bijus-logo.png'"}])[0]
        if name in category_node:
            raise ValueError('Duplicate product name in category: ' + name)
        category_node[name] = [{'IMG': "'./img/bijus-%s.jpg'" % product['id'],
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
    with open(os.path.join(args.out, 'MainItems.js'), 'w', encoding='utf-8') as output:
        output.write('// Prompt: mirror the Bij Us menu for BijTech.\n// Reason: expose its products and independent customization choices.\nAllMainItems = ' + json.dumps(menu, ensure_ascii=False, indent='\t') + ';\n')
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
