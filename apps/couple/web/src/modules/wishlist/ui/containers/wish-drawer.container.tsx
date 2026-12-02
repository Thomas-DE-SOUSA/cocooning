'use client';

import { Drawer } from '@cocooning/design-system';
import type { WishLabelItem } from '../../view-models/wish-label.view-model';
import type { WishSheetTarget } from '../../view-models/wish-sheet.view-model';
import { WishSheetContainer } from './wish-sheet.container';

type Props = {
    readonly target: WishSheetTarget | null;
    readonly isOpen: boolean;
    readonly opening: number;
    readonly labels: readonly WishLabelItem[];
    readonly onClose: () => void;
};

// The sheet keeps its target while it slides down; keyed by the opening, a new opening starts from a fresh form.
export function WishDrawerContainer({
    target,
    isOpen,
    opening,
    labels,
    onClose,
}: Props) {
    return (
        <Drawer
            open={isOpen}
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
        >
            {target === null ? null : (
                <WishSheetContainer
                    key={opening}
                    target={target}
                    labels={labels}
                    onClose={onClose}
                />
            )}
        </Drawer>
    );
}
