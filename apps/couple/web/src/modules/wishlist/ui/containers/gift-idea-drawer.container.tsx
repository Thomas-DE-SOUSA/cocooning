'use client';

import { Drawer } from '@cocooning/design-system';
import type { SheetTarget } from '../../view-models/wish-sheet.view-model';
import { GiftIdeaSheetContainer } from './gift-idea-sheet.container';

type Props = {
    readonly target: SheetTarget | null;
    readonly isOpen: boolean;
    readonly opening: number;
    readonly onClose: () => void;
};

// The sheet of an idea keeps its target while it slides down; keyed by the opening, a new opening starts afresh.
export function GiftIdeaDrawerContainer({
    target,
    isOpen,
    opening,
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
                <GiftIdeaSheetContainer
                    key={opening}
                    target={target}
                    onClose={onClose}
                />
            )}
        </Drawer>
    );
}
