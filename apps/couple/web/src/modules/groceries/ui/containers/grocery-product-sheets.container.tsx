'use client';

import { Drawer, DrawerContent } from '@cocooning/design-system';
import type { GroceryAisleOption } from '../../view-models/grocery-aisle-choice.view-model';
import type {
    GroceryProductEditTarget,
    GroceryProductSheetTarget,
} from '../../view-models/grocery-aisles-screen.view-model';
import type { GroceryCatalogSheetContext } from '../../view-models/grocery-catalog-sheet.view-model';
import { GroceryProductActionsContainer } from './grocery-product-actions.container';
import { GroceryProductSheetContainer } from './grocery-product-sheet.container';

type DrawerTarget<T> = {
    readonly target: T | null;
    readonly isOpen: boolean;
    readonly opening: number;
    readonly close: () => void;
};

type Props = {
    readonly actions: DrawerTarget<GroceryProductEditTarget>;
    readonly sheet: DrawerTarget<GroceryProductSheetTarget>;
    readonly aisles: readonly GroceryAisleOption[];
    readonly contextOf: (close: () => void) => GroceryCatalogSheetContext;
    readonly onEdit: (target: GroceryProductEditTarget) => void;
};

// R7, decision 0085: the two sheets of a product held down on the list, its actions then the sheet of « Rayons ».
export function GroceryProductSheetsContainer(props: Props) {
    const { actions, sheet } = props;
    return (
        <>
            <Drawer
                open={actions.isOpen}
                onOpenChange={(open) => {
                    if (!open) actions.close();
                }}
            >
                <DrawerContent>
                    {actions.target === null ? null : (
                        <GroceryProductActionsContainer
                            key={actions.opening}
                            target={actions.target}
                            context={props.contextOf(actions.close)}
                            onEdit={props.onEdit}
                        />
                    )}
                </DrawerContent>
            </Drawer>
            <Drawer
                open={sheet.isOpen}
                onOpenChange={(open) => {
                    if (!open) sheet.close();
                }}
            >
                <DrawerContent>
                    {sheet.target === null ? null : (
                        <GroceryProductSheetContainer
                            key={sheet.opening}
                            target={sheet.target}
                            aisles={props.aisles}
                            context={props.contextOf(sheet.close)}
                            onClose={sheet.close}
                        />
                    )}
                </DrawerContent>
            </Drawer>
        </>
    );
}
