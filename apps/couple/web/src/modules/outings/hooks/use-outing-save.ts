import type { OutingForm } from '@cocooning/couple-client-business-logic/outings';
import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import {
    type OutingLabelKind,
    OutingVisibilityEnum,
} from '@cocooning/couple-shared-kernel/enums';
import { ok, type Result } from '@cocooning/shared-kernel/utils';
import { useTransition } from 'react';
import type { OutingSheetGateway } from '../gateways/ports/outing-sheet.gateway';
import { toOutingFormValues } from '../presenters/outing-form.presenter';
import {
    type OutingPhotoChoice,
    type OutingSaveFailure,
    OutingSaveFollowUpEnum,
    OutingSheetModeEnum,
    type OutingSheetTarget,
} from '../view-models/outing-sheet.view-model';
import { sendOutingPhoto } from './send-outing-photo';

type Options = {
    readonly gateway: OutingSheetGateway;
    readonly target: OutingSheetTarget;
    readonly onSaved: (failure: OutingSaveFailure | null) => void;
    readonly onFailed: (error: ApiError) => void;
};

type CommandResult = Promise<Result<null, ApiError>>;

// R1, R3 to R6: the details first; then, on an edit, « Pour qui » when it changed (R2); then the photo. A refusal after
// the details leaves the date saved.
export function useOutingSave({ gateway, target, onSaved, onFailed }: Options) {
    const [isSaving, startTransition] = useTransition();
    const saveDetails = async (
        form: OutingForm,
        labelKind: OutingLabelKind,
    ): Promise<Result<string, ApiError>> => {
        const values = toOutingFormValues(form);
        if (target.mode === OutingSheetModeEnum.CREATE) {
            return gateway.create(values, labelKind);
        }
        const edited = await gateway.edit(target.outingId, values, labelKind);
        return edited.success ? ok(target.outingId) : edited;
    };
    const sendVisibility = (
        outingId: string,
        form: OutingForm,
    ): CommandResult => {
        if (target.mode === OutingSheetModeEnum.CREATE)
            return Promise.resolve(ok(null));
        if (form.visibility === target.visibility)
            return Promise.resolve(ok(null));
        return form.visibility === OutingVisibilityEnum.SHARED
            ? gateway.share(outingId)
            : gateway.makePrivate(outingId);
    };
    const save = (
        form: OutingForm,
        labelKind: OutingLabelKind,
        choice: OutingPhotoChoice,
    ) =>
        startTransition(async () => {
            const saved = await saveDetails(form, labelKind);
            if (!saved.success) {
                onFailed(saved.error);
                return;
            }
            const visibility = await sendVisibility(saved.value, form);
            const hadPhoto =
                target.mode === OutingSheetModeEnum.EDIT &&
                target.photoSrc !== null;
            const photo = await sendOutingPhoto(
                gateway,
                saved.value,
                hadPhoto,
                choice,
            );
            if (!visibility.success) {
                onSaved({
                    followUp: OutingSaveFollowUpEnum.VISIBILITY,
                    error: visibility.error,
                });
                return;
            }
            onSaved(
                photo.sent.success
                    ? null
                    : {
                          followUp: OutingSaveFollowUpEnum.PHOTO,
                          step: photo.step,
                          error: photo.sent.error,
                      },
            );
        });
    return { isSaving, save };
}
