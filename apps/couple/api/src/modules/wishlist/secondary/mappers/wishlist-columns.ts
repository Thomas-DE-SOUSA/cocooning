import type { WishlistExceptionCode } from '@cocooning/couple-contract/wishlist';
import { WishlistException } from '@cocooning/couple-server-business-logic/wishlist';
import { parseEnum } from '@cocooning/shared-kernel/utils';

// An enumerated column read back (adapters.md rule 5); an unknown value is the aggregate's *_DATA_CORRUPTED.
export const toEnumColumn = <TEnum extends Record<string, string>>(
    raw: string,
    enumObject: TEnum,
    label: string,
    code: WishlistExceptionCode,
): TEnum[keyof TEnum] => {
    try {
        return parseEnum(raw, enumObject, label);
    } catch {
        throw new WishlistException({ code, message: `Unknown ${label}` });
    }
};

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
