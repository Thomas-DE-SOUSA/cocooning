import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { toast } from '@cocooning/design-system';
import { useRouter } from 'next/navigation';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { describeApiResultError } from '@/shared/application/api-result/describe-api-result-error';
import { WISHLIST_NAMESPACE } from '../data/wishlist-i18n-namespace';
import { resolveWishCommandFailureFollowUp } from '../presenters/wish-command-failure.presenter';
import { WishCommandFailureFollowUpEnum as FollowUp } from '../view-models/wish-command.view-model';

type Options<C extends string> = {
    // The keys of the wishlist namespace: the short confirmation of each command, and the title of its failure toast.
    readonly doneKeys: Readonly<Record<C, string>>;
    readonly failureKeys: Readonly<Record<C, string>>;
    // What follows a success or a stale wish or idea: close a sheet, leave a deleted page; the page is read again after.
    readonly onSettled: ((command: C) => void) | null;
};

// A toast after each command on a wish or an idea, then the page read again (decision 0036).
export function useCommandFeedback<C extends string>({
    doneKeys,
    failureKeys,
    onSettled,
}: Options<C>) {
    const { t } = useTranslation(WISHLIST_NAMESPACE);
    const router = useRouter();
    const settle = useCallback(
        (command: C) => {
            onSettled?.(command);
            router.refresh();
        },
        [onSettled, router],
    );
    const onDone = useCallback(
        (command: C) => {
            const doneKey: string = doneKeys[command];
            toast.success(t(doneKey));
            settle(command);
        },
        [t, doneKeys, settle],
    );
    const onFailed = useCallback(
        (command: C, error: ApiError) => {
            const failureKey: string = failureKeys[command];
            toast.error(t(failureKey), {
                description: describeApiResultError(error, t),
            });
            const followUp = resolveWishCommandFailureFollowUp(error);
            if (followUp === FollowUp.SIGN_IN) {
                router.replace(WebRouterEnum.ACCOUNT_SIGN_IN);
            }
            if (followUp === FollowUp.REFRESH) settle(command);
        },
        [t, failureKeys, router, settle],
    );
    return { onDone, onFailed };
}
