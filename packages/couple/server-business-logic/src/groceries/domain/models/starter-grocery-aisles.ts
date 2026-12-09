export type StarterGroceryAisle = {
    readonly name: string;
    readonly products: ReadonlyArray<string>;
};

// R9, decision 0078: the aisles a couple starts with, in the order of the shop, and their everyday products, all
// « on l'a ». The migration that creates the tables writes the same set for the couples already formed.
export const STARTER_GROCERY_AISLES: ReadonlyArray<StarterGroceryAisle> = [
    {
        name: 'Fruits et légumes',
        products: [
            'Bananes',
            'Pommes',
            'Citrons',
            'Tomates',
            'Salade',
            'Carottes',
            'Courgettes',
            'Oignons',
            'Ail',
            'Pommes de terre',
            'Avocats',
        ],
    },
    {
        name: 'Viandes et poissons',
        products: [
            'Poulet',
            'Steaks hachés',
            'Jambon',
            'Lardons',
            'Saumon',
            'Thon frais',
            'Saucisses',
        ],
    },
    {
        name: 'Produits frais',
        products: [
            'Lait',
            'Œufs',
            'Beurre',
            'Crème fraîche',
            'Yaourts',
            'Fromage râpé',
            'Emmental',
            'Mozzarella',
            "Jus d'orange",
        ],
    },
    {
        name: 'Féculents',
        products: [
            'Pâtes',
            'Riz',
            'Semoule',
            'Lentilles',
            'Pain de mie',
            'Farine',
        ],
    },
    {
        name: 'Conserves',
        products: [
            'Thon en boîte',
            'Tomates pelées',
            'Maïs',
            'Pois chiches',
            'Haricots rouges',
            'Sauce tomate',
        ],
    },
    {
        name: 'Épicerie',
        products: [
            "Huile d'olive",
            'Vinaigre',
            'Sel',
            'Poivre',
            'Sucre',
            'Café',
            'Thé',
            'Céréales',
            'Confiture',
            'Moutarde',
            'Biscuits',
            'Chocolat',
        ],
    },
    {
        name: 'Boissons',
        products: [
            'Eau plate',
            'Eau gazeuse',
            'Jus de fruits',
            'Sirop',
            'Bière',
            'Vin',
        ],
    },
    {
        name: 'Surgelés',
        products: [
            'Légumes surgelés',
            'Frites',
            'Pizza',
            'Poisson pané',
            'Glaces',
        ],
    },
    {
        name: 'Hygiène',
        products: [
            'Déodorant',
            'Gel douche',
            'Shampoing',
            'Dentifrice',
            'Brosses à dents',
            'Papier toilette',
            'Mouchoirs',
            'Coton-tiges',
            'Lingettes',
        ],
    },
    {
        name: 'Entretien',
        products: [
            'Liquide vaisselle',
            'Pastilles lave-vaisselle',
            'Lessive',
            'Adoucissant',
            'Éponges',
            'Essuie-tout',
            'Sacs poubelle',
            'Nettoyant multi-surfaces',
        ],
    },
];
