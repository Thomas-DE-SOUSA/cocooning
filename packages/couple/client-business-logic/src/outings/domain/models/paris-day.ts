// R12: "today" is the day in Paris, where the couple lives, as the API reads it; en-CA writes YYYY-MM-DD.
const PARIS_DAY_FORMAT = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Paris',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
});

export const toParisDay = (now: Date): string => PARIS_DAY_FORMAT.format(now);
