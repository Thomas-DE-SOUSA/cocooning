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
import { WISHLIST_NAMESPACE } from '../data/wishlist-i18n-namespace';
import { resolveWishCommandFailureFollowUp } from '../presenters/wish-command-failure.presenter';
import { WishCommandFailureFollowUpEnum as FollowUp } from '../view-models/wish-command.view-model';
import {
    type WishPhotoFailure,
    WishPhotoStepEnum,
} from '../view-models/wish-sheet.view-model';

// R3: the image of the link could not become the photo; the wish is saved and the screen says « photo introuvable ».
const isLinkImageMissing = ({ step, error }: WishPhotoFailure): boolean =>
    step === WishPhotoStepEnum.FROM_LINK &&
    error.code === ApiErrorCodeEnum.VALIDATION_ERROR;

// After the save of the sheet: a toast, the sheet closed and the page read again.
export function useWishSheetFeedback(isEdition: boolean, onClose: () => void) {
    const { t } = useTranslation(WISHLIST_NAMESPACE);
    const router = useRouter();
    const closeAndRefresh = useCallback(() => {
        onClose();
        router.refresh();
    }, [onClose, router]);
    const onSaved = useCallback(
        (photoFailure: WishPhotoFailure | null) => {
            if (photoFailure === null) {
                toast.success(t(isEdition ? 'toast.saved' : 'toast.created'));
            } else {
                toast.error(
                    t(
                        isLinkImageMissing(photoFailure)
                            ? 'toast.photoNotFound'
                            : 'toast.photoFailed',
                    ),
                    {
                        description: describeApiResultError(
                            photoFailure.error,
                            t,
                        ),
                    },
                );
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
            const followUp = resolveWishCommandFailureFollowUp(error);
            if (followUp === FollowUp.SIGN_IN) {
                router.replace(WebRouterEnum.ACCOUNT_SIGN_IN);
            }
            if (followUp === FollowUp.REFRESH) closeAndRefresh();
        },
        [t, isEdition, router, closeAndRefresh],
    );
    return { onSaved, onFailed };
}
