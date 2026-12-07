'use client';

import type { OutingLabelResponse } from '@cocooning/couple-contract/outings';
import { DrawerNested } from '@cocooning/design-system';
import { outingSheetGateway } from '../../gateways';
import { useOutingSheet } from '../../hooks/use-outing-sheet';
import { OutingLabelSheetModeEnum } from '../../view-models/outing-label-sheet.view-model';
import type { OutingSheetTarget } from '../../view-models/outing-sheet.view-model';
import { OutingSheetView } from '../views/outing-sheet.view';
import { OutingLabelSheetContainer } from './outing-label-sheet.container';

type Props = {
    readonly target: OutingSheetTarget;
    readonly labels: readonly OutingLabelResponse[];
    readonly onClose: () => void;
};

// The date sheet inside its drawer, with the nested sheet of a new label above it (decision 0057).
export function OutingSheetContainer({ target, labels, onClose }: Props) {
    const sheet = useOutingSheet({
        gateway: outingSheetGateway,
        target,
        labels,
        onClose,
    });
    const { newLabel } = sheet;
    return (
        <>
            <OutingSheetView
                isEdition={sheet.isEdition}
                form={sheet.form}
                labels={sheet.labels}
                hasCuisine={sheet.hasCuisine}
                canMakePrivate={sheet.canMakePrivate}
                photo={sheet.photoField}
                isFilling={sheet.fill.isFilling}
                isSaving={sheet.isSaving}
                onNewLabel={newLabel.open}
                onFill={sheet.fill.fill}
                onCancel={onClose}
                onSubmit={sheet.submit}
            />
            <DrawerNested
                open={newLabel.isOpen}
                onOpenChange={(open) => {
                    if (!open) newLabel.close();
                }}
            >
                {newLabel.opening === 0 ? null : (
                    <OutingLabelSheetContainer
                        key={newLabel.opening}
                        target={{
                            mode: OutingLabelSheetModeEnum.CREATE,
                            labels: sheet.labels,
                        }}
                        onClose={newLabel.close}
                        onSettled={(label) => {
                            if (label !== null) newLabel.onDone(label);
                        }}
                    />
                )}
            </DrawerNested>
        </>
    );
}
