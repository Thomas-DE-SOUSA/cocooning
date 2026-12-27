// R2: a product missing in a list is a row; « on l'a » is its absence. Who marked it and when (decision 0078).
export type GroceryMissingProduct = {
    readonly productId: string;
    readonly markedBy: string;
    readonly markedAt: Date;
};

// How many products are missing in my home and in the other partner's (decision 0087).
export type GroceryMissingCounts = {
    readonly mine: number;
    readonly partner: number;
};
