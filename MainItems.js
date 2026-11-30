// Prompt: skip "Drankje erbij?" and "Iets zoets erbij?" from the scrape action.
// Reason: omit upsell choice groups while keeping drinks and sweets as separate products.
// Prompt: missing images on the front page. Reason: preserve category artwork when the menu is regenerated.
// Prompt: generate images for missing tiles. Reason: use generated croissant photos where Bij Us has no image.
// Prompt: mirror the Bij Us menu for BijTech.
// Reason: expose its products and independent customization choices.
AllMainItems = {
	"IMG": "./img/bijus-logo.png",
	"Warme broodjes": [
		{
			"IMG": "'./img/category-warme-broodjes.png'",
			"Broodje B.C.L.T.C.": [
				{
					"IMG": "'./img/bijus-13.jpg'",
					"OPTIONS": [
						{
							"type": "select",
							"choices": [
								"Wit stokbrood",
								"Bruin stokbrood"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Extra kip",
								"Extra spek",
								"Extra kaas",
								"Extra saus"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Zonder sla",
								"Zonder tomaat",
								"Zonder kaas",
								"Zonder spek",
								"Zonder saus"
							]
						}
					]
				}
			],
			"Broodje gehaktbal": [
				{
					"IMG": "'./img/bijus-14.jpg'",
					"OPTIONS": [
						{
							"type": "select",
							"choices": [
								"Wit stokbrood",
								"Bruin stokbrood"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Kaas",
								"Sla",
								"Tomaat",
								"Komkommer",
								"Ui",
								"Krokante uitjes",
								"Augurk",
								"Jalapeño"
							]
						}
					]
				}
			],
			"B.C.L.T.C. Halal": [
				{
					"IMG": "'./img/bijus-33.jpg'",
					"OPTIONS": [
						{
							"type": "select",
							"choices": [
								"Wit stokbrood",
								"Bruin stokbrood"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Extra kip",
								"Extra kaas",
								"Extra kalkoenspek",
								"Extra saus"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Zonder sla",
								"Zonder tomaat",
								"Zonder kaas",
								"Zonder kalkoenspek",
								"Zonder saus"
							]
						}
					]
				}
			],
			"Broodje Cheddar Kip": [
				{
					"IMG": "'./img/bijus-74.jpg'",
					"OPTIONS": [
						{
							"type": "select",
							"choices": [
								"Wit stokbrood",
								"Bruin stokbrood"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Extra kip",
								"Extra cheddarsaus",
								"Extra nacho's",
								"Extra jalapeño",
								"Augurk",
								"Krokante uitjes"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Zonder sla",
								"Zonder ui",
								"Zonder jalapeño",
								"Zonder nachos"
							]
						}
					]
				}
			],
			"Broodje Hot Honey Kip": [
				{
					"IMG": "'./img/bijus-75.jpg'",
					"OPTIONS": [
						{
							"type": "select",
							"choices": [
								"Wit stokbrood",
								"Bruin stokbrood"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Extra kip",
								"Kaas",
								"Jalapeño"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Zonder sla",
								"Zonder augurk",
								"Zonder rode ui",
								"Zonder krokante ui"
							]
						}
					]
				}
			],
			"Broodje kipsate": [
				{
					"IMG": "'./img/bijus-12.jpg'",
					"OPTIONS": [
						{
							"type": "select",
							"choices": [
								"Wit stokbrood",
								"Bruin stokbrood"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Extra kip",
								"Extra satésaus",
								"Jalapeño"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Zonder atjar",
								"Zonder krokante ui"
							]
						}
					]
				}
			],
			"Broodje Ceasar Kip": [
				{
					"IMG": "'./img/bijus-49.jpg'",
					"OPTIONS": [
						{
							"type": "select",
							"choices": [
								"Wit stokbrood",
								"Bruin stokbrood"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Extra kip",
								"Extra ceasar saus",
								"Extra parmezaanse kaas"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Zonder sla",
								"Zonder komkommer",
								"Zonder ui",
								"Zonder parmezaan"
							]
						}
					]
				}
			],
			"Broodje omelet": [
				{
					"IMG": "'./img/bijus-5.jpg'",
					"OPTIONS": [
						{
							"type": "select",
							"choices": [
								"Wit stokbrood",
								"Bruin stokbrood"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Spek",
								"Kaas",
								"Kalkoenspek (halal)",
								"Champignon"
							]
						}
					]
				}
			],
			"Broodje pulled pork": [
				{
					"IMG": "'./img/bijus-6.jpg'",
					"OPTIONS": [
						{
							"type": "select",
							"choices": [
								"Wit stokbrood",
								"Bruin stokbrood"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Extra pulled pork",
								"Extra jalapenõ",
								"Extra augurk"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Zonder ui",
								"Zonder augurk",
								"Zonder jalapeño"
							]
						}
					]
				}
			],
			"Broodje beenham": [
				{
					"IMG": "'./img/bijus-15.jpg'",
					"OPTIONS": [
						{
							"type": "select",
							"choices": [
								"Wit stokbrood",
								"Bruin stokbrood"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Exta beenham",
								"Augurk",
								"Jalapeño",
								"Krokante uitjes"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Zonder sla",
								"Zonder tomaat",
								"Zonder komkommer",
								"Zonder ui"
							]
						}
					]
				}
			],
			"Broodje Falafel": [
				{
					"IMG": "'./img/bijus-35.jpg'",
					"OPTIONS": [
						{
							"type": "select",
							"choices": [
								"Wit stokbrood",
								"Bruin stokbrood"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Extra falafel",
								"Extra hummus"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Zonder sla",
								"Zonder tomaat",
								"Zonder ui",
								"Zonder augurk"
							]
						}
					]
				}
			]
		}
	],
	"Koude broodjes": [
		{
			"IMG": "'./img/category-koude-broodjes.png'",
			"Broodje carpaccio": [
				{
					"IMG": "'./img/bijus-2.jpg'",
					"OPTIONS": [
						{
							"type": "select",
							"choices": [
								"Wit stokbrood",
								"Bruin stokbrood"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Extra carpaccio",
								"Extra truffelmayonaise",
								"Extra parmezaanse kaas",
								"Extra pijnboompitten"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Zonder rucola",
								"Zonder pijnboompitten",
								"Zonder parmezaan"
							]
						}
					]
				}
			],
			"Broodje gezond": [
				{
					"IMG": "'./img/bijus-1.jpg'",
					"OPTIONS": [
						{
							"type": "select",
							"choices": [
								"Wit stokbrood",
								"Bruin stokbrood"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Extra eiersalade",
								"Extra kaas",
								"Extra ham"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Zonder sla",
								"Zonder tomaat",
								"Zonder komkommer",
								"Zonder ham",
								"Zonder kaas"
							]
						}
					]
				}
			],
			"Broodje gezond kip": [
				{
					"IMG": "'./img/bijus-41.jpg'",
					"OPTIONS": [
						{
							"type": "select",
							"choices": [
								"Wit stokbrood",
								"Bruin stokbrood"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Extra eiersalade",
								"Extra kip",
								"Extra kaas"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Zonder sla",
								"Zonder tomaat",
								"Zonder komkommer",
								"Zonder kip",
								"Zonder kaas"
							]
						}
					]
				}
			],
			"Pittige Kip": [
				{
					"IMG": "'./img/bijus-39.jpg'",
					"OPTIONS": [
						{
							"type": "select",
							"choices": [
								"Wit stokbrood",
								"Bruin stokbrood"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Extra kip",
								"Extra saus"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Zonder sla",
								"Zonder tomaat",
								"Zonder komkommer",
								"Zonder ui"
							]
						}
					]
				}
			],
			"Kerrie-Kip": [
				{
					"IMG": "'./img/bijus-38.jpg'",
					"OPTIONS": [
						{
							"type": "select",
							"choices": [
								"Wit stokbrood",
								"Bruin stokbrood"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Extra kip",
								"Extra saus"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Zonder sla",
								"Zonder tomaat",
								"Zonder ui",
								"Zonder augurk"
							]
						}
					]
				}
			],
			"Pesto-Kip": [
				{
					"IMG": "'./img/bijus-37.jpg'",
					"OPTIONS": [
						{
							"type": "select",
							"choices": [
								"Wit stokbrood",
								"Bruin stokbrood"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Extra kip",
								"Extra pesto",
								"Extra pijnboompitten"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Zonder sla",
								"Zonder tomaat",
								"Zonder pijnboompitten"
							]
						}
					]
				}
			],
			"Kip en kalkoen": [
				{
					"IMG": "'./img/bijus-50.jpg'",
					"OPTIONS": [
						{
							"type": "select",
							"choices": [
								"Wit stokbrood",
								"Bruin stokbrood"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Extra kip",
								"Extra saus",
								"Extra kalkoenspek",
								"Extra augurk"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Zonder sla",
								"Zonder augurk",
								"Zonder kalkoenspek"
							]
						}
					]
				}
			],
			"Broodje avocado": [
				{
					"IMG": "'./img/bijus-3.jpg'",
					"OPTIONS": [
						{
							"type": "select",
							"choices": [
								"Wit stokbrood",
								"Bruin stokbrood"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Extra avocado",
								"Extra hummus",
								"Extra balsamico"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Zonder tomaat",
								"Zonder komkommer",
								"Zonder rucola",
								"Zonder olijfolie",
								"Zonder balsamico"
							]
						}
					]
				}
			],
			"Hummus": [
				{
					"IMG": "'./img/bijus-36.jpg'",
					"OPTIONS": [
						{
							"type": "select",
							"choices": [
								"Wit stokbrood",
								"Bruin stokbrood"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Zonder tomaat",
								"Zonder komkommer",
								"Zonder pijnboompitten",
								"Zonder rucola",
								"Zonder olijfolie"
							]
						}
					]
				}
			],
			"Broodje zalm": [
				{
					"IMG": "'./img/bijus-4.jpg'",
					"OPTIONS": [
						{
							"type": "select",
							"choices": [
								"Wit stokbrood",
								"Bruin stokbrood"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Extra zalm",
								"Extra kruidenroomkaas",
								"Extra ui"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Zonder komkommer",
								"Zonder ui",
								"Zonder rucola"
							]
						}
					]
				}
			],
			"Broodje brie": [
				{
					"IMG": "'./img/bijus-8.jpg'",
					"OPTIONS": [
						{
							"type": "select",
							"choices": [
								"Wit stokbrood",
								"Bruin stokbrood"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Extra brie",
								"Extra spek",
								"Extra walnoten",
								"Extra honing",
								"Rucola"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Zonder walnoten",
								"Zonder honing"
							]
						}
					]
				}
			],
			"Broodje caprese": [
				{
					"IMG": "'./img/bijus-76.jpg'",
					"OPTIONS": [
						{
							"type": "select",
							"choices": [
								"Wit stokbrood",
								"Bruin stokbrood"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Extra pesto",
								"Extra mozzarella",
								"Extra balsamico",
								"Extra pijnboompitten",
								"Olijfolie"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Zonder pijnboompitten",
								"Zonder tomaat",
								"Zonder rucola",
								"Zonder balsamico"
							]
						}
					]
				}
			],
			"Broodje kruidenroomkaas": [
				{
					"IMG": "'./img/bijus-9.jpg'",
					"OPTIONS": [
						{
							"type": "select",
							"choices": [
								"Wit stokbrood",
								"Bruin stokbrood"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Zonder komkommer",
								"Zonder rucola"
							]
						}
					]
				}
			],
			"Broodje eiersalade": [
				{
					"IMG": "'./img/bijus-10.jpg'",
					"OPTIONS": [
						{
							"type": "select",
							"choices": [
								"Wit stokbrood",
								"Bruin stokbrood"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Spek",
								"Sla",
								"Tomaat",
								"Komkommer",
								"Ui",
								"Krokante uitjes",
								"Augurk",
								"Jalapeño"
							]
						}
					]
				}
			],
			"Broodje tonijnsalade": [
				{
					"IMG": "'./img/bijus-11.jpg'",
					"OPTIONS": [
						{
							"type": "select",
							"choices": [
								"Wit stokbrood",
								"Bruin stokbrood"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Sla",
								"Tomaat",
								"Komkommer",
								"Ui",
								"Gekookt ei",
								"Krokante uitjes",
								"Augurk",
								"Jalapeño"
							]
						}
					]
				}
			],
			"Broodje filet Americain": [
				{
					"IMG": "'./img/bijus-16.jpg'",
					"OPTIONS": [
						{
							"type": "select",
							"choices": [
								"Wit stokbrood",
								"Bruin stokbrood"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Extra ei",
								"Extra ui"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Zonder ei",
								"Zonder ui",
								"Zonder peper",
								"Zonder zout"
							]
						}
					]
				}
			],
			"Broodje Martino": [
				{
					"IMG": "'./img/bijus-51.jpg'",
					"OPTIONS": [
						{
							"type": "select",
							"choices": [
								"Wit stokbrood",
								"Bruin stokbrood"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Extra ei",
								"Extra ui",
								"Extra martino saus"
							]
						},
						{
							"type": "checkbox",
							"choices": [
								"Zonder augurk",
								"Zonder ui",
								"Zonder zout",
								"Zonder peper"
							]
						}
					]
				}
			]
		}
	],
	"Zoetigheden": [
		{
			"IMG": "'./img/category-zoetigheden.png'",
			"Red Velvet muffin": [
				{
					"IMG": "'./img/bijus-43.jpg'",
					"OPTIONS": []
				}
			],
			"Chocolade muffin": [
				{
					"IMG": "'./img/bijus-26.jpg'",
					"OPTIONS": []
				}
			],
			"Appel-kaneel muffin": [
				{
					"IMG": "'./img/bijus-27.jpg'",
					"OPTIONS": []
				}
			],
			"Speculoos Caramel muffin": [
				{
					"IMG": "'./img/bijus-44.jpg'",
					"OPTIONS": []
				}
			],
			"Luikse suikerwafel": [
				{
					"IMG": "'./img/bijus-28.jpg'",
					"OPTIONS": []
				}
			],
			"Luikse suikerwafel Nutella": [
				{
					"IMG": "'./img/bijus-52.jpg'",
					"OPTIONS": []
				}
			],
			"Poffertjes met poedersuiker": [
				{
					"IMG": "'./img/bijus-53.jpg'",
					"OPTIONS": []
				}
			],
			"Poffertjes met Nutella": [
				{
					"IMG": "'./img/bijus-54.jpg'",
					"OPTIONS": []
				}
			],
			"Poffertjes met stroop": [
				{
					"IMG": "'./img/bijus-55.jpg'",
					"OPTIONS": []
				}
			],
			"Croissant": [
				{
					"IMG": "'./img/bijus-69.jpg'",
					"OPTIONS": []
				}
			],
			"Croissant met aardbeienjam": [
				{
					"IMG": "'./img/generated-bijus-67.png'",
					"OPTIONS": []
				}
			],
			"Croissant met Nutella": [
				{
					"IMG": "'./img/generated-bijus-68.png'",
					"OPTIONS": []
				}
			]
		}
	],
	"Frisdranken": [
		{
			"IMG": "'./img/category-frisdranken.png'",
			"Verse jus d'orange 250 ml": [
				{
					"IMG": "'./img/bijus-47.jpg'",
					"OPTIONS": []
				}
			],
			"Verse jus d'orange 500ml": [
				{
					"IMG": "'./img/bijus-48.jpg'",
					"OPTIONS": []
				}
			],
			"Coca-Cola": [
				{
					"IMG": "'./img/bijus-17.jpg'",
					"OPTIONS": []
				}
			],
			"Coca-Cola zero": [
				{
					"IMG": "'./img/bijus-18.jpg'",
					"OPTIONS": []
				}
			],
			"Fanta Orange": [
				{
					"IMG": "'./img/bijus-19.jpg'",
					"OPTIONS": []
				}
			],
			"Seven up": [
				{
					"IMG": "'./img/bijus-20.jpg'",
					"OPTIONS": []
				}
			],
			"Redbull": [
				{
					"IMG": "'./img/bijus-31.jpg'",
					"OPTIONS": []
				}
			],
			"Red Bull Suikervrij ": [
				{
					"IMG": "'./img/bijus-72.jpg'",
					"OPTIONS": []
				}
			],
			"Red Bull Sea Blue Edition": [
				{
					"IMG": "'./img/bijus-71.jpg'",
					"OPTIONS": []
				}
			],
			"Red Bull Pink Edition": [
				{
					"IMG": "'./img/bijus-70.jpg'",
					"OPTIONS": []
				}
			],
			"Lipton Ice Tea": [
				{
					"IMG": "'./img/bijus-21.jpg'",
					"OPTIONS": []
				}
			],
			"Lipton Ice Tea Green": [
				{
					"IMG": "'./img/bijus-22.jpg'",
					"OPTIONS": []
				}
			],
			"Lipton Ice Tea Peach": [
				{
					"IMG": "'./img/bijus-42.jpg'",
					"OPTIONS": []
				}
			],
			"Chaudfontaine Rood": [
				{
					"IMG": "'./img/bijus-23.jpg'",
					"OPTIONS": []
				}
			],
			"Chaudfontaine blauw": [
				{
					"IMG": "'./img/bijus-30.jpg'",
					"OPTIONS": []
				}
			]
		}
	]
};
