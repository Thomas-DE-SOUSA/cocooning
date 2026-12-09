import type { GroceryRefusal } from '@cocooning/couple-client-business-logic/groceries';
import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { toast } from '@cocooning/design-system';
import { useRouter } from 'next/navigation';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { describeApiResultError } from '@/shared/application/api-result/describe-api-result-error';
import { GROCERIES_NAMESPACE } from '../data/groceries-i18n-namespace';
import { GROCERY_FAILURE_KEYS } from '../data/grocery-toast-keys';
import { resolveGroceryFailureFollowUp } from '../presenters/grocery-failure.presenter';
import {
    type GroceryCommand,
    type GroceryFailureFollowUp,
    GroceryFailureFollowUpEnum,
    type GroceryFailureReport,
} from '../view-models/grocery-command.view-model';

// Decision 0010: a refused command says why in a toast; a refused session goes back to sign-in. The caller reads the
// list again when the follow-up says REFRESH.
export function useGroceryFailure(): GroceryFailureReport {
    const { t } = useTranslation(GROCERIES_NAMESPACE);
    const router = useRouter();
    return useCallback(
        (
            command: GroceryCommand,
            error: GroceryRefusal,
            description: string | null,
        ): GroceryFailureFollowUp => {
            toast.error(t(GROCERY_FAILURE_KEYS[command]), {
                description: description ?? describeApiResultError(error, t),
            });
            const followUp = resolveGroceryFailureFollowUp(error);
            if (followUp === GroceryFailureFollowUpEnum.SIGN_IN) {
                router.replace(WebRouterEnum.ACCOUNT_SIGN_IN);
            }
            return followUp;
        },
        [t, router],
    );
}
