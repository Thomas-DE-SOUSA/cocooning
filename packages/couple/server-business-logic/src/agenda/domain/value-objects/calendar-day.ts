const MILLISECONDS_PER_DAY = 86_400_000;
const ISO_DAY_LENGTH = 'YYYY-MM-DD'.length;

// Decision 0047: days are YYYY-MM-DD of the Paris wall clock; "today" is the Paris day, whatever the server's time zone.
const PARIS_DAY_FORMAT = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Paris',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
});

export const parisDayOf = (instant: Date): string =>
    PARIS_DAY_FORMAT.format(instant);

// Day arithmetic at midnight UTC, where a day always lasts 24 hours.
const midnightOf = (day: string): number => Date.parse(`${day}T00:00:00.000Z`);

export const addDays = (day: string, count: number): string =>
    new Date(midnightOf(day) + count * MILLISECONDS_PER_DAY)
        .toISOString()
        .slice(0, ISO_DAY_LENGTH);

export const daysBetween = (from: string, to: string): number =>
    Math.round((midnightOf(to) - midnightOf(from)) / MILLISECONDS_PER_DAY);
