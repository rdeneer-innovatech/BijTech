# Prompt: mirror the Bij Us menu for BijTech.
# Reason: protect product deduplication and independent customization choices.
import unittest
from scrape_bijus import Products, Choices, build_menu


class BijUsMenuTests(unittest.TestCase):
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
