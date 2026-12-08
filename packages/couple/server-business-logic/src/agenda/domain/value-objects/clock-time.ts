const CLOCK_TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

// An hour of the day on the Paris wall clock, written HH:MM (decision 0047); two of them compare as strings.
export const isClockTime = (value: string): boolean =>
    CLOCK_TIME_PATTERN.test(value);

const PARIS_CLOCK_TIME_FORMAT = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Paris',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
});

// Decision 0047: the hour of an instant on the Paris wall clock, HH:MM, whatever the server's time zone.
export const parisClockTimeOf = (instant: Date): string =>
    PARIS_CLOCK_TIME_FORMAT.format(instant);
