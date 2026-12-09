'use client';

import { Drawer, DrawerContent } from '@cocooning/design-system';
import type { GroceryAisleOption } from '../../view-models/grocery-aisle-choice.view-model';
import type {
    GroceryAisleSheetTarget,
    GroceryProductSheetTarget,
} from '../../view-models/grocery-aisles-screen.view-model';
import type { GroceryCatalogSheetContext } from '../../view-models/grocery-catalog-sheet.view-model';
import { GroceryAisleSheetContainer } from './grocery-aisle-sheet.container';
import { GroceryProductSheetContainer } from './grocery-product-sheet.container';

type DrawerTarget<T> = {
    readonly target: T | null;
    readonly isOpen: boolean;
    readonly opening: number;
    readonly close: () => void;
};

type Props = {
    readonly product: DrawerTarget<GroceryProductSheetTarget>;
    readonly aisle: DrawerTarget<GroceryAisleSheetTarget>;
    readonly aisles: readonly GroceryAisleOption[];
    readonly contextOf: (close: () => void) => GroceryCatalogSheetContext;
};

// The two sheets of « Rayons »; DrawerContent already leaves room for the iPhone home bar, the views add none.
export function GroceryAislesSheetsContainer(props: Props) {
    const { product, aisle } = props;
    return (
        <>
            <Drawer
                open={product.isOpen}
                onOpenChange={(open) => {
                    if (!open) product.close();
                }}
            >
                <DrawerContent>
                    {product.target === null ? null : (
                        <GroceryProductSheetContainer
                            key={product.opening}
                            target={product.target}
                            aisles={props.aisles}
                            context={props.contextOf(product.close)}
                            onClose={product.close}
                        />
                    )}
                </DrawerContent>
            </Drawer>
            <Drawer
                open={aisle.isOpen}
                onOpenChange={(open) => {
                    if (!open) aisle.close();
                }}
            >
                <DrawerContent>
                    {aisle.target === null ? null : (
                        <GroceryAisleSheetContainer
                            key={aisle.opening}
                            target={aisle.target}
                            context={props.contextOf(aisle.close)}
                            onClose={aisle.close}
                        />
                    )}
                </DrawerContent>
            </Drawer>
        </>
    );
}
