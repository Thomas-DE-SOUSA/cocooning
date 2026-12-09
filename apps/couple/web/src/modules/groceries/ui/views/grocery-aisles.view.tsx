'use client';

import type { GroceryAisleEntry } from '@cocooning/couple-client-business-logic/groceries';
import { Button, Card } from '@cocooning/design-system';
import { Plus } from 'lucide-react';
import type { Ref } from 'react';
import { useTranslation } from 'react-i18next';
import { GROCERIES_NAMESPACE } from '../../data/groceries-i18n-namespace';
import type { AisleHandleProps } from '../../view-models/grocery-aisles-screen.view-model';
import { GroceryAisleProducts } from '../components/grocery-aisle-products';
import { GroceryAisleRow } from '../components/grocery-aisle-row';
import { GroceryAislesHeader } from '../components/grocery-aisles-header';

type Product = GroceryAisleEntry['products'][number];

type Props = {
    readonly listHref: string;
    readonly aisles: readonly GroceryAisleEntry[];
    readonly expandedAisleId: string | null;
    readonly draggedAisleId: string | null;
    readonly rowRef: (aisleId: string) => Ref<HTMLLIElement>;
    readonly handleProps: (aisleId: string, index: number) => AisleHandleProps;
    readonly onToggle: (aisleId: string) => void;
    readonly onOpenProduct: (
        aisle: GroceryAisleEntry,
        product: Product,
    ) => void;
    readonly onAddProduct: (aisleId: string) => void;
    readonly onRename: (aisle: GroceryAisleEntry) => void;
    readonly onNewAisle: () => void;
};

// R7, R8: « Rayons », common to chez nous and chez moi: the aisles in the order of the shop, each opened on its
// products, then « ＋ Nouveau rayon ».
export function GroceryAislesView(props: Props) {
    const { t } = useTranslation(GROCERIES_NAMESPACE);
    return (
        <>
            <GroceryAislesHeader listHref={props.listHref} />
            <Card className="px-2 py-1">
                <ul>
                    {props.aisles.map((aisle, index) => (
                        <GroceryAisleRow
                            key={aisle.aisleId}
                            aisle={aisle}
                            isExpanded={aisle.aisleId === props.expandedAisleId}
                            isDragged={aisle.aisleId === props.draggedAisleId}
                            rowRef={props.rowRef(aisle.aisleId)}
                            handle={props.handleProps(aisle.aisleId, index)}
                            onToggle={() => props.onToggle(aisle.aisleId)}
                        >
                            <GroceryAisleProducts
                                aisle={aisle}
                                onOpenProduct={(product) =>
                                    props.onOpenProduct(aisle, product)
                                }
                                onAddProduct={() =>
                                    props.onAddProduct(aisle.aisleId)
                                }
                                onRename={() => props.onRename(aisle)}
                            />
                        </GroceryAisleRow>
                    ))}
                </ul>
            </Card>
            <Button
                variant="outline"
                className="h-12 w-full text-base"
                onClick={props.onNewAisle}
            >
                <Plus
                    aria-hidden="true"
                    className="size-5"
                />
                {t('aisles.newAisle')}
            </Button>
        </>
    );
}
