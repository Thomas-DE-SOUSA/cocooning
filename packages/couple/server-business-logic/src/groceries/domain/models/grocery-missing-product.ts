// R2: a product missing in a list is a row; « on l'a » is its absence. Who marked it and when (decision 0078).
export type GroceryMissingProduct = {
    readonly productId: string;
    readonly markedBy: string;
    readonly markedAt: Date;
};

// How many products are missing in « Chez nous » and in my « Chez moi ».
export type GroceryMissingCounts = {
    readonly home: number;
    readonly mine: number;
};
