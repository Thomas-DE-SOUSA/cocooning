import type { CalendarTaskCompletionResponse } from '@cocooning/couple-contract/agenda';
import { toParisMoment } from '../../../shared/paris-clock';
import { ViewerAudienceEnum } from '../enums/viewer-audience.enum';

// Who checked, seen by the partner who reads: « Fait par moi » or « Fait par toi » (R17).
export type CalendarTaskChecker =
    typeof ViewerAudienceEnum.ME | typeof ViewerAudienceEnum.YOU;

// The check of a row of « À faire »; the row's scheduledOn is the occurrence to uncheck.
export type DayTaskCompletion = {
    readonly doneOn: string;
    readonly doneBy: CalendarTaskChecker;
    readonly doneAt: string;
};

export const recordedParisDayOf = (
    completion: CalendarTaskCompletionResponse,
): string => toParisMoment(new Date(completion.recordedAt)).day;

// « Fait par toi à 8:12 »: the hour of the check on the Paris wall clock.
export const toDayTaskCompletion = (
    completion: CalendarTaskCompletionResponse,
    viewerId: string,
): DayTaskCompletion => ({
    doneOn: completion.doneOn,
    doneBy:
        completion.doneBy === viewerId
            ? ViewerAudienceEnum.ME
            : ViewerAudienceEnum.YOU,
    doneAt: toParisMoment(new Date(completion.recordedAt)).time,
});

// The check of the occurrence of day; a catch-up « aujourd'hui » is stored under today, the day it restarts (R18).
export const completionOfDay = (
    completions: ReadonlyArray<CalendarTaskCompletionResponse>,
    day: string,
): CalendarTaskCompletionResponse | null =>
    completions.find((completion) => completion.scheduledOn === day) ?? null;
