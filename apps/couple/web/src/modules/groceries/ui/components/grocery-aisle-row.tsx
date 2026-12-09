'use client';

import type { GroceryAisleEntry } from '@cocooning/couple-client-business-logic/groceries';
import { cn } from '@cocooning/design-system';
import { ChevronRight, GripVertical } from 'lucide-react';
import type { ReactNode, Ref } from 'react';
import { useTranslation } from 'react-i18next';
import { GROCERIES_NAMESPACE } from '../../data/groceries-i18n-namespace';
import type { AisleHandleProps } from '../../view-models/grocery-aisles-screen.view-model';

type Props = {
    readonly aisle: GroceryAisleEntry;
    readonly isExpanded: boolean;
    readonly isDragged: boolean;
    readonly rowRef: Ref<HTMLLIElement>;
    readonly handle: AisleHandleProps;
    readonly onToggle: () => void;
    readonly children: ReactNode;
};

// R8: a row of « Rayons »: the handle to drag it in the order of the shop (⋮⋮, arrow keys too), its name and how many
// products it holds; a touch opens it.
export function GroceryAisleRow({ rowRef, ...props }: Props) {
    const { t } = useTranslation(GROCERIES_NAMESPACE);
    const { aisle } = props;
    return (
        <li
            ref={rowRef}
            className={cn(
                'border-b border-border last:border-b-0',
                props.isDragged && 'rounded-xl bg-primary/10',
            )}
        >
            <div className="flex min-h-14 items-center gap-1">
                <button
                    type="button"
                    aria-label={t('aisles.move', { aisle: aisle.name })}
                    className="flex size-11 shrink-0 cursor-grab touch-none items-center justify-center text-muted-foreground"
                    {...props.handle}
                >
                    <GripVertical
                        aria-hidden="true"
                        className="size-5"
                    />
                </button>
                <button
                    type="button"
                    aria-expanded={props.isExpanded}
                    aria-label={t('aisles.open', { aisle: aisle.name })}
                    onClick={props.onToggle}
                    className="flex min-h-12 flex-1 items-center gap-2 text-left"
                >
                    <span className="min-w-0 flex-1 font-semibold break-words">
                        {aisle.name}
                    </span>
                    <span className="shrink-0 text-sm text-muted-foreground">
                        {t('aisles.productCount', {
                            count: aisle.productCount,
                        })}
                    </span>
                    <ChevronRight
                        aria-hidden="true"
                        className={cn(
                            'size-5 shrink-0 text-muted-foreground transition-transform',
                            props.isExpanded && 'rotate-90',
                        )}
                    />
                </button>
            </div>
            {props.isExpanded ? props.children : null}
        </li>
    );
}
