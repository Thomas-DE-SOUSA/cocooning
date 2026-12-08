import type { OutingMemoryForm } from '@cocooning/couple-client-business-logic/outings';
import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { toast } from '@cocooning/design-system';
import { useRouter } from 'next/navigation';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { describeApiResultError } from '@/shared/application/api-result/describe-api-result-error';
import { OUTINGS_NAMESPACE } from '../data/outings-i18n-namespace';
import type { OutingCommandGateway } from '../gateways/ports/outing-command.gateway';
import { resolveOutingFailureFollowUp } from '../presenters/outing-failure.presenter';
import { OutingFailureFollowUpEnum as FollowUp } from '../view-models/outing-command.view-model';
import { useMarkDone } from './use-mark-done';
import { useMarkDoneForm } from './use-mark-done-form';
import { useMemoryVisibility } from './use-memory-visibility';
import { useOutingPhotoChoice } from './use-outing-photo-choice';

type Options = {
    readonly gateway: OutingCommandGateway;
    readonly outingId: string;
    readonly knownMemoryIds: readonly string[];
    readonly today: string;
    // R13: one of my dates, whose memory may stay mine alone.
    readonly isPrivate: boolean;
    readonly onClose: () => void;
};

// Composition hook of « On l'a fait » (R12, R13): the form, its photo, who sees the memory, the save, a toast, then
// the page read again.
export function useMarkDoneSheet({
    today,
    isPrivate,
    onClose,
    ...options
}: Options) {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    const router = useRouter();
    const form = useMarkDoneForm(today);
    const visibility = useMemoryVisibility(isPrivate);
    const photo = useOutingPhotoChoice(
        null,
        useCallback((refusalKey: string) => toast.error(t(refusalKey)), [t]),
    );
    const saving = useMarkDone({
        ...options,
        onDone: (photoError) => {
            if (photoError === null) toast.success(t('toast.done'));
            else {
                toast.error(t('toast.memoryPhotoFailed'), {
                    description: describeApiResultError(photoError, t),
                });
            }
            onClose();
            router.refresh();
        },
        onFailed: (error: ApiError) => {
            toast.error(t('toast.doneFailed'), {
                description: describeApiResultError(error, t),
            });
            const followUp = resolveOutingFailureFollowUp(error);
            if (followUp === FollowUp.SIGN_IN) {
                router.replace(WebRouterEnum.ACCOUNT_SIGN_IN);
            }
            if (followUp === FollowUp.REFRESH) {
                onClose();
                router.refresh();
            }
        },
    });
    return {
        form,
        photoField: {
            choice: photo.choice,
            inputRef: photo.inputRef,
            onPick: photo.openPicker,
            onFile: photo.pickFile,
            onRemove: photo.remove,
        },
        visibility: visibility.choice,
        isSaving: saving.isSaving,
        submit: (values: OutingMemoryForm) =>
            saving.save(values, visibility.value, photo.choice),
    };
}
