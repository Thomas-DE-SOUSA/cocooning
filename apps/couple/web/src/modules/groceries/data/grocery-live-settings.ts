// R10: how long the row the other partner just changed stays highlighted with « Toi, à l'instant ».
export const GROCERY_HIGHLIGHT_MS = 3_000;

// How long a gesture of this phone is remembered, to recognise its own signal coming back from the API.
export const GROCERY_OWN_GESTURE_MS = 10_000;

// EventSource retries by itself after a cut; after a refusal it gives up, and the adapter opens it again after this.
export const GROCERY_LIVE_RETRY_MS = 5_000;

// R4: what is folded by hand is kept on this phone, one map per list, under this key and the kind of the list.
export const GROCERY_AISLE_FOLDS_STORAGE_KEY = 'cocooning.groceries.folds';
