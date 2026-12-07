import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { toast } from '@cocooning/design-system';
import { useRouter } from 'next/navigation';
import { useCallback, useState, useTransition } from 'react';
import { useTranslation } from 'react-i18next';
import { describeApiResultError } from '@/shared/application/api-result/describe-api-result-error';
import {
    OUTING_DONE_KEYS,
    OUTING_FAILURE_KEYS,
} from '../data/outing-toast-keys';
import { OUTINGS_NAMESPACE } from '../data/outings-i18n-namespace';
import type { OutingCommandGateway } from '../gateways/ports/outing-command.gateway';
import { resolveOutingFailureFollowUp } from '../presenters/outing-failure.presenter';
import {
    type OutingCommand,
    OutingCommandEnum,
    OutingFailureFollowUpEnum as FollowUp,
} from '../view-models/outing-command.view-model';

type Options = {
    readonly gateway: OutingCommandGateway;
    // R1: a deleted date leaves its page for its list.
    readonly backHref: string;
};

// R1, R14: delete or « On y retourne » from the page of a date, one at a time, then the page read again.
export function useOutingCommands({ gateway, backHref }: Options) {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [last, setLast] = useState<OutingCommand | null>(null);
    const onFailed = useCallback(
        (command: OutingCommand, error: ApiError) => {
            toast.error(t(OUTING_FAILURE_KEYS[command]), {
                description: describeApiResultError(error, t),
            });
            const followUp = resolveOutingFailureFollowUp(error);
            if (followUp === FollowUp.SIGN_IN) {
                router.replace(WebRouterEnum.ACCOUNT_SIGN_IN);
            }
            if (followUp === FollowUp.REFRESH) router.refresh();
        },
        [t, router],
    );
    const run = (command: OutingCommand, outingId: string) => {
        setLast(command);
        startTransition(async () => {
            const result =
                command === OutingCommandEnum.DELETE
                    ? await gateway.delete(outingId)
                    : await gateway.revisit(outingId);
            if (!result.success) {
                onFailed(command, result.error);
                return;
            }
            toast.success(t(OUTING_DONE_KEYS[command]));
            if (command === OutingCommandEnum.DELETE) router.replace(backHref);
            else router.refresh();
        });
    };
    return {
        pending: isPending ? last : null,
        isBusy: isPending,
        deleteOuting: (outingId: string) =>
            run(OutingCommandEnum.DELETE, outingId),
        revisit: (outingId: string) => run(OutingCommandEnum.REVISIT, outingId),
    };
}
