const PARIS_TIME_ZONE = 'Europe/Paris';

// en-CA writes a day YYYY-MM-DD, en-GB an hour HH:MM on 24 hours.
const PARIS_DAY_FORMAT = new Intl.DateTimeFormat('en-CA', {
    timeZone: PARIS_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
});

const PARIS_TIME_FORMAT = new Intl.DateTimeFormat('en-GB', {
    timeZone: PARIS_TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
});

export type ParisMoment = {
    readonly day: string;
    readonly time: string;
};

// The couple lives in Paris: an instant reads as a day and an hour of the Paris wall clock (decision 0047).
export const toParisMoment = (instant: Date): ParisMoment => ({
    day: PARIS_DAY_FORMAT.format(instant),
    time: PARIS_TIME_FORMAT.format(instant),
});
