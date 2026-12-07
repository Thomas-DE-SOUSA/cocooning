'use client';

import type { OutingLabelResponse } from '@cocooning/couple-contract/outings';
import { OutingLabelKindEnum } from '@cocooning/couple-shared-kernel/enums';
import { outingLabelGateway } from '../../gateways';
import { useOutingLabelForm } from '../../hooks/use-outing-label-form';
import { useOutingLabelSheet } from '../../hooks/use-outing-label-sheet';
import { presentNewOutingLabel } from '../../presenters/outing-form.presenter';
import {
    OutingLabelSheetModeEnum,
    type OutingLabelSheetTarget,
} from '../../view-models/outing-label-sheet.view-model';
import { OutingLabelSheetView } from '../views/outing-label-sheet.view';

type Props = {
    readonly target: OutingLabelSheetTarget;
    readonly onClose: () => void;
    readonly onSettled: (label: OutingLabelResponse | null) => void;
};

const initialFormOf = (target: OutingLabelSheetTarget) =>
    target.mode === OutingLabelSheetModeEnum.CREATE
        ? presentNewOutingLabel(target.labels)
        : { name: target.label.name, color: target.label.color };

// The label sheet, over the date sheet (a new label) or over the labels of the couple (one to edit); its drawer is the
// caller's.
export function OutingLabelSheetContainer({
    target,
    onClose,
    onSettled,
}: Props) {
    const form = useOutingLabelForm(initialFormOf(target));
    const sheet = useOutingLabelSheet({
        gateway: outingLabelGateway,
        target,
        onSettled,
    });
    return (
        <OutingLabelSheetView
            isEdition={sheet.isEdition}
            isDeletable={
                target.mode === OutingLabelSheetModeEnum.EDIT &&
                target.label.kind !== OutingLabelKindEnum.RESTAURANT
            }
            form={form}
            pending={sheet.pending}
            isBusy={sheet.isBusy}
            isDeletionAsked={sheet.isDeletionAsked}
            onCancel={onClose}
            onSubmit={sheet.submit}
            onAskDeletion={sheet.askDeletion}
            onConfirmDeletion={sheet.confirmDeletion}
            onKeep={sheet.keep}
        />
    );
}
