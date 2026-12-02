import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { toast } from '@cocooning/design-system';
import { useRouter } from 'next/navigation';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { describeApiResultError } from '@/shared/application/api-result/describe-api-result-error';
import { WISH_DONE_KEYS, WISH_FAILURE_KEYS } from '../data/wish-toast-keys';
import { WISHLIST_NAMESPACE } from '../data/wishlist-i18n-namespace';
import { resolveWishCommandFailureFollowUp } from '../presenters/wish-command-failure.presenter';
import {
    type WishCommand,
    WishCommandFailureFollowUpEnum as FollowUp,
} from '../view-models/wish-command.view-model';

type Options = {
    // What follows a success or a stale wish: close a sheet, leave a deleted wish's page; the page is read again after.
    readonly onSettled: ((command: WishCommand) => void) | null;
};

// A toast after each command, then the page read again (decision 0036).
export function useWishFeedback({ onSettled }: Options) {
    const { t } = useTranslation(WISHLIST_NAMESPACE);
    const router = useRouter();
    const settle = useCallback(
        (command: WishCommand) => {
            onSettled?.(command);
            router.refresh();
        },
        [onSettled, router],
    );
    const onDone = useCallback(
        (command: WishCommand) => {
            toast.success(t(WISH_DONE_KEYS[command]));
            settle(command);
        },
        [t, settle],
    );
    const onFailed = useCallback(
        (command: WishCommand, error: ApiError) => {
            toast.error(t(WISH_FAILURE_KEYS[command]), {
                description: describeApiResultError(error, t),
            });
            const followUp = resolveWishCommandFailureFollowUp(error);
            if (followUp === FollowUp.SIGN_IN) {
                router.replace(WebRouterEnum.ACCOUNT_SIGN_IN);
            }
            if (followUp === FollowUp.REFRESH) settle(command);
        },
        [t, router, settle],
    );
    return { onDone, onFailed };
}
