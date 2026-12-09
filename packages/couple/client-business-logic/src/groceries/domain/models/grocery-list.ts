import type { GroceryListResponse } from '@cocooning/couple-contract/groceries';

// One aisle of a list and one of its products, as the API reads them (R3).
export type GroceryListAisle = GroceryListResponse['aisles'][number];

export type GroceryListProduct = GroceryListAisle['products'][number];
