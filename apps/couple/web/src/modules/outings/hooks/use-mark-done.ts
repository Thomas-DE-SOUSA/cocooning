import type { OutingMemoryForm } from '@cocooning/couple-client-business-logic/outings';
import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { OutingVisibility } from '@cocooning/couple-shared-kernel/enums';
import { ok, type Result } from '@cocooning/shared-kernel/utils';
import { useTransition } from 'react';
import type { OutingCommandGateway } from '../gateways/ports/outing-command.gateway';
import {
    type OutingPhotoChoice,
    OutingPhotoChoiceEnum,
} from '../view-models/outing-sheet.view-model';

type Options = {
    readonly gateway: OutingCommandGateway;
    readonly outingId: string;
    readonly knownMemoryIds: readonly string[];
    // photoError: the memory is saved, its photo was refused.
    readonly onDone: (photoError: ApiError | null) => void;
    readonly onFailed: (error: ApiError) => void;
};

const NO_PHOTO: Result<null, ApiError> = ok(null);

// R12, R13: the memory first, mine alone or ours, sent as its fields hold it (the action validates it again), then its photo; a refused
// photo leaves the date done.
export function useMarkDone({
    gateway,
    outingId,
    knownMemoryIds,
    onDone,
    onFailed,
}: Options) {
    const [isSaving, startTransition] = useTransition();
    const save = (
        form: OutingMemoryForm,
        visibility: OutingVisibility,
        choice: OutingPhotoChoice,
    ) =>
        startTransition(async () => {
            const done = await gateway.markDone(
                outingId,
                { day: form.day, note: form.note ?? '' },
                visibility,
                knownMemoryIds,
            );
            if (!done.success) {
                onFailed(done.error);
                return;
            }
            const photo =
                choice.kind === OutingPhotoChoiceEnum.FILE &&
                done.value !== null
                    ? await gateway.uploadMemoryPhoto(
                          outingId,
                          done.value,
                          choice.file,
                      )
                    : NO_PHOTO;
            onDone(photo.success ? null : photo.error);
        });
    return { isSaving, save };
}
