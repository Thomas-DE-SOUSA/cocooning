'use client';

import { DrawerNested } from '@cocooning/design-system';
import { wishSheetGateway } from '../../gateways';
import { useWishLabelCreation } from '../../hooks/use-wish-label-creation';
import { useWishLabelForm } from '../../hooks/use-wish-label-form';
import { presentNewWishLabel } from '../../presenters/wish-form.presenter';
import type { WishLabelItem } from '../../view-models/wish-label.view-model';
import { WishLabelSheetView } from '../views/wish-label-sheet.view';

type Props = {
    readonly isOpen: boolean;
    readonly opening: number;
    readonly labels: readonly WishLabelItem[];
    readonly onClose: () => void;
    readonly onCreated: (label: WishLabelItem) => void;
};

// Decision 0057: a nested sheet above the wish sheet, which keeps its form; each opening starts afresh.
export function NewWishLabelDrawerContainer({
    isOpen,
    opening,
    labels,
    onClose,
    onCreated,
}: Props) {
    return (
        <DrawerNested
            open={isOpen}
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
        >
            {opening === 0 ? null : (
                <WishLabelSheetContainer
                    key={opening}
                    labels={labels}
                    onClose={onClose}
                    onCreated={onCreated}
                />
            )}
        </DrawerNested>
    );
}

function WishLabelSheetContainer({
    labels,
    onClose,
    onCreated,
}: Omit<Props, 'isOpen' | 'opening'>) {
    const form = useWishLabelForm(presentNewWishLabel(labels));
    const creation = useWishLabelCreation(wishSheetGateway, onCreated);
    return (
        <WishLabelSheetView
            form={form}
            isCreating={creation.isCreating}
            onCancel={onClose}
            onSubmit={creation.create}
        />
    );
}
