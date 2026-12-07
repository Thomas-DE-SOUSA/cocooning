import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { toast } from '@cocooning/design-system';
import { useRouter } from 'next/navigation';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { describeApiResultError } from '@/shared/application/api-result/describe-api-result-error';
import {
    OUTING_LABEL_DONE_KEYS,
    OUTING_LABEL_FAILURE_KEYS,
} from '../data/outing-label-toast-keys';
import { OUTINGS_NAMESPACE } from '../data/outings-i18n-namespace';
import { resolveOutingFailureFollowUp } from '../presenters/outing-failure.presenter';
import { OutingFailureFollowUpEnum as FollowUp } from '../view-models/outing-command.view-model';
import type { OutingLabelCommand } from '../view-models/outing-label-sheet.view-model';

// A toast after each label command. R8: the refusal of a label in use says how many dates I see carry it, counted on
// the phone since the API error carries no count; the sheet stays open to change them first.
export function useOutingLabelFeedback(useCount: number) {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    const router = useRouter();
    const onDone = useCallback(
        (command: OutingLabelCommand) =>
            toast.success(t(OUTING_LABEL_DONE_KEYS[command])),
        [t],
    );
    const onFailed = useCallback(
        (command: OutingLabelCommand, error: ApiError) => {
            const isInUse =
                error.backendCode ===
                OutingsExceptionCodeEnum.OUTING_LABEL_IN_USE;
            toast.error(t(OUTING_LABEL_FAILURE_KEYS[command]), {
                description: isInUse
                    ? t('labelSheet.inUse', { count: useCount })
                    : describeApiResultError(error, t),
            });
            if (resolveOutingFailureFollowUp(error) === FollowUp.SIGN_IN) {
                router.replace(WebRouterEnum.ACCOUNT_SIGN_IN);
            }
        },
        [t, useCount, router],
    );
    return { onDone, onFailed };
}
