'use client';

import type { OutingLabelResponse } from '@cocooning/couple-contract/outings';
import { Drawer, DrawerNested } from '@cocooning/design-system';
import { useRouter } from 'next/navigation';
import { useDrawerTarget } from '@/shared/application/drawer-target/use-drawer-target';
import { OutingLabelSheetModeEnum } from '../../view-models/outing-label-sheet.view-model';
import { OutingLabelsSheetView } from '../views/outing-labels-sheet.view';
import { OutingLabelSheetContainer } from './outing-label-sheet.container';

type Props = {
    readonly isOpen: boolean;
    readonly labels: readonly OutingLabelResponse[];
    readonly useCounts: Readonly<Record<string, number>>;
    readonly onClose: () => void;
};

// R7, R8: the labels of the couple, each opened in a nested sheet to edit; the page reads them again after.
export function OutingLabelsDrawerContainer({
    isOpen,
    labels,
    useCounts,
    onClose,
}: Props) {
    const router = useRouter();
    const editing = useDrawerTarget<OutingLabelResponse>();
    return (
        <Drawer
            open={isOpen}
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
        >
            <OutingLabelsSheetView
                labels={labels}
                useCounts={useCounts}
                onOpenLabel={editing.open}
                onClose={onClose}
            />
            <DrawerNested
                open={editing.isOpen}
                onOpenChange={(open) => {
                    if (!open) editing.close();
                }}
            >
                {editing.target === null ? null : (
                    <OutingLabelSheetContainer
                        key={editing.opening}
                        target={{
                            mode: OutingLabelSheetModeEnum.EDIT,
                            label: editing.target,
                            useCount:
                                useCounts[editing.target.outingLabelId] ?? 0,
                        }}
                        onClose={editing.close}
                        onSettled={() => {
                            editing.close();
                            router.refresh();
                        }}
                    />
                )}
            </DrawerNested>
        </Drawer>
    );
}
