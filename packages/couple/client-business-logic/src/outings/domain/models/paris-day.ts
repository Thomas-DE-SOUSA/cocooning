import { toParisMoment } from '../../../shared/paris-clock';

// R12: "today" is the day in Paris, where the couple lives, as the API reads it.
export const toParisDay = (now: Date): string => toParisMoment(now).day;
