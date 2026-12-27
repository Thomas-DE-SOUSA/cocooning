import { resolveRoute } from '@cocooning/client-infrastructure/shared/http';
import { GroceryListKindSchema } from '@cocooning/couple-contract/groceries';
import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';

const SAME_ORIGIN = '';

// The kind of a list in its address: the value of GroceryListKindEnum, like the space of the notes (`/spaces/SHARED`).
export const groceryListHref = (kind: GroceryListKind): string =>
    resolveRoute(SAME_ORIGIN, WebRouterEnum.GROCERY_LIST, { kind });

export const groceryAislesHref = (kind: GroceryListKind): string =>
    resolveRoute(SAME_ORIGIN, WebRouterEnum.GROCERY_AISLES, { kind });

export const groceryLiveHref = (kind: GroceryListKind): string =>
    resolveRoute(SAME_ORIGIN, WebRouterEnum.GROCERY_LIVE_RELAY, { kind });

// An address names MINE or PARTNER; anything else is no list.
export const groceryListKindOf = (input: unknown): GroceryListKind | null => {
    const kind = GroceryListKindSchema.safeParse(input);
    return kind.success ? kind.data : null;
};
