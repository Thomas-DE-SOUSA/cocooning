import type { CalendarTaskCompletionResponse } from '@cocooning/couple-contract/agenda';
import { toParisMoment } from '../../../shared/paris-clock';
import { ViewerAudienceEnum } from '../enums/viewer-audience.enum';

// Who checked, seen by the partner who reads: « Fait par moi » or « Fait par toi » (R17).
export type CalendarTaskChecker =
    typeof ViewerAudienceEnum.ME | typeof ViewerAudienceEnum.YOU;

// scheduledOn is the occurrence to uncheck: a catch-up done today was scheduled on an earlier day (R18).
export type DayTaskCompletion = {
    readonly scheduledOn: string;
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
    scheduledOn: completion.scheduledOn,
    doneOn: completion.doneOn,
    doneBy:
        completion.doneBy === viewerId
            ? ViewerAudienceEnum.ME
            : ViewerAudienceEnum.YOU,
    doneAt: toParisMoment(new Date(completion.recordedAt)).time,
});

// The check of the occurrence of day: its own, or a catch-up done that day for an earlier one, which restarted the series (R18).
export const completionOfDay = (
    completions: ReadonlyArray<CalendarTaskCompletionResponse>,
    day: string,
): CalendarTaskCompletionResponse | null =>
    completions.find((completion) => completion.scheduledOn === day) ??
    completions.find(
        (completion) =>
            completion.doneOn === day && completion.scheduledOn < day,
    ) ??
    null;
