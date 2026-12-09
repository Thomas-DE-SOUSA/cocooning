'use client';

import { Drawer, DrawerContent } from '@cocooning/design-system';
import type { GroceryListResponse } from '@cocooning/couple-contract/groceries';
import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import type { GroceryCatalogGateway } from '../../gateways/ports/grocery-catalog.gateway';
import type { GroceryFailureReport } from '../../view-models/grocery-command.view-model';
import type { GroceryGestures } from '../../view-models/grocery-gestures.view-model';
import {
    type GrocerySheetState,
    GrocerySheetStepEnum,
} from '../../view-models/grocery-list-screen.view-model';
import { AddGrocerySheetContainer } from './add-grocery-sheet.container';
import { NewGroceryProductSheetContainer } from './new-grocery-product-sheet.container';

type Props = {
    readonly kind: GroceryListKind;
    readonly list: GroceryListResponse;
    readonly sheet: GrocerySheetState;
    readonly catalog: GroceryCatalogGateway;
    readonly gestures: GroceryGestures;
    readonly report: GroceryFailureReport;
    readonly onMarkMissing: (productId: string) => void;
    readonly onCatalogChanged: () => void;
};

// One sheet for adding: typing first, then « Nouveau produit » in place; DrawerContent stays mounted between both and
// already leaves room for the iPhone home bar, so the views add none.
export function GrocerySheetContainer(props: Props) {
    const { sheet } = props;
    const backToAdd = () => {
        props.onCatalogChanged();
        sheet.backToAdd();
    };
    return (
        <Drawer
            open={sheet.isOpen}
            onOpenChange={(open) => {
                if (!open) sheet.close();
            }}
        >
            <DrawerContent key={sheet.opening}>
                {sheet.step.kind === GrocerySheetStepEnum.ADD ? (
                    <AddGrocerySheetContainer
                        list={props.list}
                        onMarkMissing={props.onMarkMissing}
                        onNewProduct={sheet.toNewProduct}
                        onClose={sheet.close}
                    />
                ) : (
                    <NewGroceryProductSheetContainer
                        kind={props.kind}
                        name={sheet.step.name}
                        list={props.list}
                        catalog={props.catalog}
                        gestures={props.gestures}
                        report={props.report}
                        onCreated={backToAdd}
                        onCancel={sheet.backToAdd}
                        onUseTaken={(productId) => {
                            props.onMarkMissing(productId);
                            sheet.backToAdd();
                        }}
                    />
                )}
            </DrawerContent>
        </Drawer>
    );
}
