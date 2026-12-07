'use client';

import type { OutingLabelResponse } from '@cocooning/couple-contract/outings';
import { Drawer } from '@cocooning/design-system';
import type { OutingSheetTarget } from '../../view-models/outing-sheet.view-model';
import { OutingSheetContainer } from './outing-sheet.container';

type Props = {
    readonly target: OutingSheetTarget | null;
    readonly isOpen: boolean;
    readonly opening: number;
    readonly labels: readonly OutingLabelResponse[];
    readonly onClose: () => void;
};

// The sheet keeps its target while it slides down; keyed by the opening, a new opening starts from a fresh form.
export function OutingDrawerContainer({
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
                <OutingSheetContainer
                    key={opening}
                    target={target}
                    labels={labels}
                    onClose={onClose}
                />
            )}
        </Drawer>
    );
}
