import type { OutingForm } from '@cocooning/couple-client-business-logic/outings';
import type { OutingLabelResponse } from '@cocooning/couple-contract/outings';
import { OutingLabelKindEnum } from '@cocooning/couple-shared-kernel/enums';
import { toast } from '@cocooning/design-system';
import { useCallback } from 'react';
import { useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { OUTINGS_NAMESPACE } from '../data/outings-i18n-namespace';
import type { OutingSheetGateway } from '../gateways/ports/outing-sheet.gateway';
import {
    OutingSheetModeEnum,
    type OutingSheetTarget,
} from '../view-models/outing-sheet.view-model';
import { useNewOutingLabel } from './use-new-outing-label';
import { useOutingForm } from './use-outing-form';
import { useOutingLinkFill } from './use-outing-link-fill';
import { useOutingPhotoChoice } from './use-outing-photo-choice';
import { useOutingSave } from './use-outing-save';
import { useOutingSheetFeedback } from './use-outing-sheet-feedback';

type Options = {
    readonly gateway: OutingSheetGateway;
    readonly target: OutingSheetTarget;
    readonly labels: readonly OutingLabelResponse[];
    readonly onClose: () => void;
};

const mergeLabels = (
    labels: readonly OutingLabelResponse[],
    created: readonly OutingLabelResponse[],
) => [
    ...labels,
    ...created.filter(
        (label) =>
            !labels.some((one) => one.outingLabelId === label.outingLabelId),
    ),
];

// Composition hook of the date sheet (R1 to R7): the form, its photo, « Remplir », a new label picked at once, the save.
export function useOutingSheet({ gateway, target, labels, onClose }: Options) {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    const isEdition = target.mode === OutingSheetModeEnum.EDIT;
    const form = useOutingForm(target.formInput);
    const photo = useOutingPhotoChoice(
        isEdition ? target.photoSrc : null,
        useCallback((refusalKey: string) => toast.error(t(refusalKey)), [t]),
    );
    const fill = useOutingLinkFill({
        gateway,
        form,
        onImage: photo.takeLinkImage,
    });
    const saving = useOutingSave({
        gateway,
        target,
        ...useOutingSheetFeedback(isEdition, onClose),
    });
    const newLabel = useNewOutingLabel(
        useCallback(
            (label: OutingLabelResponse) =>
                form.setValue('labelId', label.outingLabelId, {
                    shouldDirty: true,
                    shouldValidate: true,
                }),
            [form],
        ),
    );
    const allLabels = mergeLabels(labels, newLabel.created);
    const labelId = useWatch({ control: form.control, name: 'labelId' });
    const kindOf = (id: string) =>
        allLabels.find((label) => label.outingLabelId === id)?.kind ??
        OutingLabelKindEnum.CUSTOM;
    return {
        isEdition,
        form,
        labels: allLabels,
        newLabel,
        hasCuisine: kindOf(labelId) === OutingLabelKindEnum.RESTAURANT,
        canMakePrivate: !isEdition || target.canMakePrivate,
        photoField: {
            choice: photo.choice,
            inputRef: photo.inputRef,
            onPick: photo.openPicker,
            onFile: photo.pickFile,
            onRemove: photo.remove,
        },
        fill,
        isSaving: saving.isSaving,
        submit: (values: OutingForm) =>
            saving.save(values, kindOf(values.labelId), photo.choice),
    };
}
