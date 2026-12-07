import type { OutingsExceptionCode } from '@cocooning/couple-contract/outings';
import { OutingsException } from '@cocooning/couple-server-business-logic/outings';
import { parseEnum } from '@cocooning/shared-kernel/utils';

// An enumerated column read back (adapters.md rule 5); an unknown value is the aggregate's *_DATA_CORRUPTED.
export const toEnumColumn = <TEnum extends Record<string, string>>(
    raw: string,
    enumObject: TEnum,
    label: string,
    code: OutingsExceptionCode,
): TEnum[keyof TEnum] => {
    try {
        return parseEnum(raw, enumObject, label);
    } catch {
        throw new OutingsException({ code, message: `Unknown ${label}` });
    }
};

export const toNullableEnumColumn = <TEnum extends Record<string, string>>(
    raw: string | null,
    enumObject: TEnum,
    label: string,
    code: OutingsExceptionCode,
): TEnum[keyof TEnum] | null =>
    raw === null ? null : toEnumColumn(raw, enumObject, label, code);

export const toMetadataSnapshot = (raw: {
    readonly createdAt: Date;
    readonly updatedAt: Date;
    readonly deletedAt: Date | null;
}) => ({
    createdAt: raw.createdAt.toISOString(),
    updatedAt: raw.updatedAt.toISOString(),
    deletedAt: raw.deletedAt === null ? null : raw.deletedAt.toISOString(),
});

export const toDeletedAtColumn = (deletedAt: string | null): Date | null =>
    deletedAt === null ? null : new Date(deletedAt);

// A day YYYY-MM-DD is written at midnight UTC and read back as such, never as an instant (decision 0047).
export const toDayColumn = (day: string): Date =>
    new Date(`${day}T00:00:00.000Z`);

export const fromDayColumn = (column: Date): string =>
    column.toISOString().slice(0, 10);
