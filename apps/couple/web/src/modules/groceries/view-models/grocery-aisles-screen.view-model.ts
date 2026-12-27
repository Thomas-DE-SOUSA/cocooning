import type {
    PointerEvent as ReactPointerEvent,
    KeyboardEvent as ReactKeyboardEvent,
} from 'react';

// The sheet of a product on « Rayons »: a new one in an aisle, or one of the couple to rename, move or delete (R7).
export const GroceryProductSheetModeEnum = {
    CREATE: 'CREATE',
    EDIT: 'EDIT',
} as const;

export type GroceryProductSheetTarget =
    | {
          readonly mode: typeof GroceryProductSheetModeEnum.CREATE;
          readonly aisleId: string;
      }
    | {
          readonly mode: typeof GroceryProductSheetModeEnum.EDIT;
          readonly productId: string;
          readonly name: string;
          readonly aisleId: string;
      };

// A product of the couple opened to rename, move or delete, from « Rayons » or from a long press on the list (R7).
export type GroceryProductEditTarget = Extract<
    GroceryProductSheetTarget,
    { readonly mode: typeof GroceryProductSheetModeEnum.EDIT }
>;

// The sheet of an aisle: a new one, or one to rename or delete (R8).
export type GroceryAisleSheetTarget =
    | { readonly mode: typeof GroceryProductSheetModeEnum.CREATE }
    | {
          readonly mode: typeof GroceryProductSheetModeEnum.EDIT;
          readonly aisleId: string;
          readonly name: string;
      };

// What the drag handle of an aisle row listens to (R8): a finger or a mouse, and the arrow keys.
export type AisleHandleProps = {
    readonly onPointerDown: (event: ReactPointerEvent<HTMLElement>) => void;
    readonly onPointerMove: (event: ReactPointerEvent<HTMLElement>) => void;
    readonly onPointerUp: () => void;
    readonly onPointerCancel: () => void;
    readonly onKeyDown: (event: ReactKeyboardEvent<HTMLElement>) => void;
};
