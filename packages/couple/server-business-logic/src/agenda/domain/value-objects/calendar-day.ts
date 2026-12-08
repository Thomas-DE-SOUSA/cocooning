// Decision 0047: days are YYYY-MM-DD of the Paris wall clock; "today" is the Paris day, whatever the server's time zone.
const PARIS_DAY_FORMAT = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Paris',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
});

export const parisDayOf = (instant: Date): string =>
    PARIS_DAY_FORMAT.format(instant);
