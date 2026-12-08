import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { toast } from '@cocooning/design-system';
import { useRouter } from 'next/navigation';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { describeApiResultError } from '@/shared/application/api-result/describe-api-result-error';
import {
    CALENDAR_TASK_DONE_KEYS,
    CALENDAR_TASK_FAILURE_KEYS,
} from '../data/calendar-task-toast-keys';
import { CALENDAR_TASKS_NAMESPACE } from '../data/calendar-tasks-i18n-namespace';
import { resolveCalendarTaskCommandFailureFollowUp } from '../presenters/calendar-task-command-failure.presenter';
import { CalendarEventCommandFailureFollowUpEnum as FollowUp } from '../view-models/calendar-event-command.view-model';
import type { CalendarTaskCommand } from '../view-models/calendar-task-command.view-model';

// After a task command: a short toast (none for a check, the box says it), the sheet closed and the agenda read again.
export function useCalendarTaskFeedback(onClose: () => void) {
    const { t } = useTranslation(CALENDAR_TASKS_NAMESPACE);
    const router = useRouter();
    const closeAndRefresh = useCallback(() => {
        onClose();
        router.refresh();
    }, [onClose, router]);
    const onDone = useCallback(
        (command: CalendarTaskCommand) => {
            const key = CALENDAR_TASK_DONE_KEYS[command];
            if (key !== null) toast.success(t(key));
            closeAndRefresh();
        },
        [t, closeAndRefresh],
    );
    const onFailed = useCallback(
        (command: CalendarTaskCommand, error: ApiError) => {
            toast.error(t(CALENDAR_TASK_FAILURE_KEYS[command]), {
                description: describeApiResultError(error, t),
            });
            const followUp = resolveCalendarTaskCommandFailureFollowUp(error);
            if (followUp === FollowUp.SIGN_IN) {
                router.replace(WebRouterEnum.ACCOUNT_SIGN_IN);
            }
            if (followUp === FollowUp.REFRESH) closeAndRefresh();
        },
        [t, router, closeAndRefresh],
    );
    return { onDone, onFailed };
}
