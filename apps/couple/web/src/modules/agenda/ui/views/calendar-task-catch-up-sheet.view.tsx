'use client';

import {
    DrawerContent,
    DrawerDescription,
    DrawerTitle,
} from '@cocooning/design-system';
import { useTranslation } from 'react-i18next';
import { CommandButton } from '@/shared/ui/command-button';
import { CALENDAR_TASKS_NAMESPACE } from '../../data/calendar-tasks-i18n-namespace';
import type { CalendarTaskCatchUpViewModel } from '../../view-models/agenda-task.view-model';

type Props = {
    readonly catchUp: CalendarTaskCatchUpViewModel;
    readonly pendingAnswer: string | null;
    readonly isBusy: boolean;
    readonly onAnswer: (doneOn: string) => void;
};

// R18: a late task asks « faite quand ? »: the day it fell keeps the next ones, today moves them.
export function CalendarTaskCatchUpSheetView({
    catchUp,
    pendingAnswer,
    isBusy,
    onAnswer,
}: Props) {
    const { t } = useTranslation(CALENDAR_TASKS_NAMESPACE);
    const scheduledDayKey = catchUp.isYesterday
        ? 'catchUp.yesterday'
        : 'catchUp.scheduledDay';
    return (
        <DrawerContent>
            <div className="flex flex-col gap-3.5 px-5 pt-3 pb-6">
                <DrawerTitle className="font-display text-[22px]">
                    {t('catchUp.title', { title: catchUp.title })}
                </DrawerTitle>
                <DrawerDescription className="text-[15px] text-muted-foreground">
                    {catchUp.isYesterday
                        ? t('catchUp.lateYesterday')
                        : t('catchUp.lateOn', { day: catchUp.lateDay })}
                </DrawerDescription>
                <div className="grid grid-cols-2 gap-2">
                    <CommandButton
                        variant="outline"
                        label={t(scheduledDayKey, {
                            day: catchUp.scheduledDay,
                        })}
                        pendingLabel={t('catchUp.checking')}
                        isPending={pendingAnswer === catchUp.scheduledOn}
                        isBusy={isBusy}
                        onClick={() => onAnswer(catchUp.scheduledOn)}
                    />
                    <CommandButton
                        variant="primary"
                        label={t('catchUp.today')}
                        pendingLabel={t('catchUp.checking')}
                        isPending={pendingAnswer === catchUp.today}
                        isBusy={isBusy}
                        onClick={() => onAnswer(catchUp.today)}
                    />
                </div>
                {catchUp.nextDayAfterToday === null ? null : (
                    <p className="text-sm text-muted-foreground">
                        {t('catchUp.shift', {
                            day: catchUp.nextDayAfterToday,
                        })}
                    </p>
                )}
            </div>
        </DrawerContent>
    );
}
