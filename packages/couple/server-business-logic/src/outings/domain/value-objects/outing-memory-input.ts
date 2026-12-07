import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { OUTING_MEMORY_NOTE_MAX_LENGTH } from '@cocooning/couple-shared-kernel/limits';
import { isCalendarDay } from '@cocooning/shared-kernel/utils';
import { OutingsException } from '../exceptions/outings.exception';
import type { OutingMemoryInput } from '../models/outing.aggregate.type';
import { toOptionalOutingText } from './optional-outing-text';

// R12: "today" is the day in Paris, where the couple lives, whatever the server's time zone; en-CA writes YYYY-MM-DD.
const PARIS_DAY_FORMAT = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Paris',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
});

const toMemoryDay = (raw: string | null, now: Date): string => {
    if (raw === null) return PARIS_DAY_FORMAT.format(now);
    if (isCalendarDay(raw)) return raw;
    throw new OutingsException({
        code: OutingsExceptionCodeEnum.OUTING_MEMORY_DAY_INVALID,
        message: 'Invalid outing memory day',
    });
};

// R12: the day of a memory (today by default) and its optional word.
export const createOutingMemoryInput = (
    raw: { readonly day: string | null; readonly note: string | null },
    now: Date,
): OutingMemoryInput => ({
    day: toMemoryDay(raw.day, now),
    note: toOptionalOutingText(raw.note, {
        max: OUTING_MEMORY_NOTE_MAX_LENGTH,
        code: OutingsExceptionCodeEnum.OUTING_MEMORY_NOTE_INVALID,
        message: 'Invalid outing memory note',
    }),
});
