# Prompt: mirror the Bij Us menu for BijTech.
# Reason: protect product deduplication and independent customization choices.
import unittest
from scrape_bijus import Products, Choices, build_menu


class BijUsMenuTests(unittest.TestCase):
    # Prompt: skip "Drankje erbij?" and "Iets zoets erbij?" from the scrape action.
    # Reason: exclude only the two upsell groups, preserving later choices and separate products.
    def test_excludes_named_upsell_groups(self):
        parser = Choices()
        parser.feed('<div class="form-group form-group-label"><label>Broodje</label></div>'
                    '<select class="vreterijSelectOptie"><option data-naam="Wit">Wit</option></select>'
                    '<div class="form-group form-group-label"><label> Drankje&#x20;erbij? </label></div>'
                    '<input type="checkbox" class="vreterijOptie" data-group="o" data-naam="Coca Cola">'
                    '<div class="form-group form-group-label"><label>Iets zoets erbij?</label></div>'
                    '<select class="vreterijSelectOptie"><option data-naam="Wafel">Wafel</option></select>'
                    '<input type="checkbox" class="vreterijOptie" data-group="p" data-naam="Muffin">'
                    '<div class="form-group form-group-label"><label>Extra</label></div>'
                    '<input type="checkbox" class="vreterijOptie" data-group="p" data-naam="Kaas">')
        self.assertEqual(parser.groups, [{'type': 'select', 'choices': ['Wit']},
                                         {'type': 'checkbox', 'choices': ['Kaas']}])
        menu, _ = build_menu([{'id': '1', 'name': 'Coca Cola', 'category': 'Frisdranken', 'options': []}])
        self.assertIn('Coca Cola', menu['Frisdranken'][0])

    # Prompt: missing images on the front page.
    # Reason: rescans must preserve category images and still support future unknown categories.
    def test_category_images_and_fallback(self):
        products = [{'id': str(i), 'name': 'Item', 'category': category, 'options': []}
                    for i, category in enumerate(('Warme broodjes', 'Koude broodjes', 'Zoetigheden', 'Frisdranken', 'Nieuw'))]
        menu, _ = build_menu(products)
        for name, image in [('Warme broodjes', 'category-warme-broodjes.png'),
                            ('Koude broodjes', 'category-koude-broodjes.png'),
                            ('Zoetigheden', 'category-zoetigheden.png'),
                            ('Frisdranken', 'category-frisdranken.png'),
                            ('Nieuw', 'bijus-logo.png')]:
            self.assertEqual(menu[name][0]['IMG'], "'./img/%s'" % image)

    # Prompt: generate images for missing tiles.
    # Reason: preserve generated fallbacks until a real restaurant photo becomes available.
    def test_generated_image_is_used_only_when_product_has_no_photo(self):
        product = {'id': '67', 'name': 'Croissant met aardbeienjam',
                   'category': 'Zoetigheden', 'options': [], 'image': ''}
        menu, _ = build_menu([product])
        self.assertEqual(menu['Zoetigheden'][0][product['name']][0]['IMG'],
                         "'./img/generated-bijus-67.png'")
        product['image'] = 'https://example.com/real.jpg'
        menu, _ = build_menu([product])
        self.assertEqual(menu['Zoetigheden'][0][product['name']][0]['IMG'],
                         "'./img/bijus-67.jpg'")

    def test_products_deduplicated_and_images_associated(self):
        parser = Products()
        parser.feed('<div class="dish pc-invoeren" data-productid="13" data-productnaam="B&amp;C" data-productcategorie="Lunch"><div><img src="/one.png"></div></div>'
                    '<div class="dish" data-productid="13" data-productnaam="B&amp;C" data-productcategorie="Lunch"></div>')
        self.assertEqual(len(parser.products), 1)
        self.assertEqual(parser.products['13']['name'], 'B&C')
        self.assertEqual(parser.products['13']['image'], 'https://www.bijus.nl/one.png')

    def test_choices_and_menu_preserve_multiple_checkbox_choices(self):
        parser = Choices()
        parser.feed('<select class="vreterijSelectOptie"><option data-naam="Wit">Wit</option><option data-naam="Bruin">Bruin</option></select>'
                    '<input type="checkbox" class="vreterijOptie" data-group="a" data-naam="Kaas">'
                    '<input type="checkbox" class="vreterijOptie" data-group="a" data-naam="Saus">')
        menu, tree = build_menu([{'id': '13', 'name': 'B&C', 'category': 'Lunch', 'options': parser.groups}])
        groups = menu['Lunch'][0]['B&C'][0]['OPTIONS']
        self.assertEqual(groups, [{'type': 'select', 'choices': ['Wit', 'Bruin']},
                                  {'type': 'checkbox', 'choices': ['Kaas', 'Saus']}])
        self.assertEqual(tree[0]['itemCount'], 1)


if __name__ == '__main__':
    unittest.main()
