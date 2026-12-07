import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { toast } from '@cocooning/design-system';
import { useRouter } from 'next/navigation';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { describeApiResultError } from '@/shared/application/api-result/describe-api-result-error';
import { OUTINGS_NAMESPACE } from '../data/outings-i18n-namespace';
import { resolveOutingFailureFollowUp } from '../presenters/outing-failure.presenter';
import { OutingFailureFollowUpEnum as FollowUp } from '../view-models/outing-command.view-model';
import {
    type OutingSaveFailure,
    OutingSaveFollowUpEnum,
    OutingPhotoStepEnum,
} from '../view-models/outing-sheet.view-model';

// R6: the image of the link could not become the photo; the date is saved and the screen says « photo introuvable ».
const failureKeyOf = (failure: OutingSaveFailure): string => {
    if (failure.followUp === OutingSaveFollowUpEnum.VISIBILITY) {
        return 'toast.visibilityFailed';
    }
    const isLinkImageMissing =
        failure.step === OutingPhotoStepEnum.FROM_LINK &&
        failure.error.code === ApiErrorCodeEnum.VALIDATION_ERROR;
    return isLinkImageMissing ? 'toast.photoNotFound' : 'toast.photoFailed';
};

// After the save of the date sheet: a toast, the sheet closed and the page read again.
export function useOutingSheetFeedback(
    isEdition: boolean,
    onClose: () => void,
) {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    const router = useRouter();
    const closeAndRefresh = useCallback(() => {
        onClose();
        router.refresh();
    }, [onClose, router]);
    const onSaved = useCallback(
        (failure: OutingSaveFailure | null) => {
            if (failure === null) {
                toast.success(t(isEdition ? 'toast.saved' : 'toast.created'));
            } else {
                toast.error(t(failureKeyOf(failure)), {
                    description: describeApiResultError(failure.error, t),
                });
            }
            closeAndRefresh();
        },
        [t, isEdition, closeAndRefresh],
    );
    const onFailed = useCallback(
        (error: ApiError) => {
            toast.error(
                t(isEdition ? 'toast.saveFailed' : 'toast.createFailed'),
                {
                    description: describeApiResultError(error, t),
                },
            );
            const followUp = resolveOutingFailureFollowUp(error);
            if (followUp === FollowUp.SIGN_IN) {
                router.replace(WebRouterEnum.ACCOUNT_SIGN_IN);
            }
            if (followUp === FollowUp.REFRESH) closeAndRefresh();
        },
        [t, isEdition, router, closeAndRefresh],
    );
    return { onSaved, onFailed };
}
