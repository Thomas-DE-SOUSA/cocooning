'use client';

import {
    CALENDAR_TASK_INTERVAL_MAX_DAYS,
    CALENDAR_TASK_INTERVAL_MIN_DAYS,
} from '@cocooning/couple-shared-kernel/limits';
import { Button } from '@cocooning/design-system';
import { Minus, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { CALENDAR_TASKS_NAMESPACE } from '../../data/calendar-tasks-i18n-namespace';

type Props = {
    readonly intervalDays: string;
    readonly onStep: (step: number) => void;
};

const LABEL_ID = 'calendar-task-interval-label';

// R15: « Se répète », then « − Tous les 2 jours + », from every day to every 365 days.
export function CalendarTaskIntervalRow({ intervalDays, onStep }: Props) {
    const { t } = useTranslation(CALENDAR_TASKS_NAMESPACE);
    const interval = Number(intervalDays);
    return (
        <div className="flex min-h-12 items-center justify-between gap-2 pl-4">
            <span
                id={LABEL_ID}
                className="text-base"
            >
                {t('form.interval.label')}
            </span>
            <div className="flex items-center">
                <Button
                    variant="ghost"
                    className="size-11 px-0"
                    aria-label={t('form.interval.moreOften')}
                    disabled={interval <= CALENDAR_TASK_INTERVAL_MIN_DAYS}
                    onClick={() => onStep(-1)}
                >
                    <Minus aria-hidden />
                </Button>
                <output
                    aria-labelledby={LABEL_ID}
                    aria-live="polite"
                    className="min-w-32 text-center text-base font-semibold tabular-nums"
                >
                    {interval === CALENDAR_TASK_INTERVAL_MIN_DAYS
                        ? t('form.interval.everyDay')
                        : t('form.interval.everyNDays', { count: interval })}
                </output>
                <Button
                    variant="ghost"
                    className="size-11 px-0"
                    aria-label={t('form.interval.lessOften')}
                    disabled={interval >= CALENDAR_TASK_INTERVAL_MAX_DAYS}
                    onClick={() => onStep(1)}
                >
                    <Plus aria-hidden />
                </Button>
            </div>
        </div>
    );
}
