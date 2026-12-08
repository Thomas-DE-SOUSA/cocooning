const CALENDAR_DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MILLISECONDS_PER_DAY = 86_400_000;
const ISO_DAY_LENGTH = 'YYYY-MM-DD'.length;

// Day arithmetic at midnight UTC, where a day always lasts 24 hours.
const midnightOf = (day: string): number => Date.parse(`${day}T00:00:00.000Z`);

// A real day of the calendar, written YYYY-MM-DD: 2021-02-30 is refused.
export const isCalendarDay = (value: string): boolean => {
    if (!CALENDAR_DAY_PATTERN.test(value)) return false;
    const midnight = midnightOf(value);
    return (
        !Number.isNaN(midnight) &&
        new Date(midnight).toISOString().startsWith(value)
    );
};

export const addDays = (day: string, count: number): string =>
    new Date(midnightOf(day) + count * MILLISECONDS_PER_DAY)
        .toISOString()
        .slice(0, ISO_DAY_LENGTH);

export const daysBetween = (from: string, to: string): number =>
    Math.round((midnightOf(to) - midnightOf(from)) / MILLISECONDS_PER_DAY);
