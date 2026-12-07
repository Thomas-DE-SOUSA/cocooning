import type { OutingsExceptionCode } from '@cocooning/couple-contract/outings';
import { OutingsException } from '../exceptions/outings.exception';

export type OptionalOutingTextRule = {
    readonly max: number;
    readonly code: OutingsExceptionCode;
    readonly message: string;
};

// R3, R12: a free text, trimmed, at most `max` signs; blank is none.
export const toOptionalOutingText = (
    raw: string | null,
    { max, code, message }: OptionalOutingTextRule,
): string | null => {
    const value = raw === null ? '' : raw.trim();
    if (value.length === 0) return null;
    if (value.length <= max) return value;
    throw new OutingsException({ code, message, context: { max } });
};
