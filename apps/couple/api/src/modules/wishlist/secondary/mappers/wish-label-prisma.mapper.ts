import type { WishLabel } from '@cocooning/couple-prisma/client';
import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import type { WishLabelSnapshot } from '@cocooning/couple-server-business-logic/wishlist';
import { LabelColorEnum } from '@cocooning/couple-shared-kernel/enums';
import {
    toDeletedAtColumn,
    toEnumColumn,
    toMetadataSnapshot,
} from './wishlist-columns';

export type WishLabelRow = WishLabel;

export type WishLabelStateColumns = {
    readonly name: string;
    readonly color: string;
    readonly updatedAt: Date;
    readonly deletedAt: Date | null;
};

export function toWishLabelSnapshot(raw: WishLabelRow): WishLabelSnapshot {
    return {
        id: raw.id,
        coupleId: raw.coupleId,
        ownerId: raw.ownerId,
        name: raw.name,
        color: toEnumColumn(
            raw.color,
            LabelColorEnum,
            'LabelColor',
            WishlistExceptionCodeEnum.WISH_LABEL_DATA_CORRUPTED,
        ),
        version: raw.version,
        metadata: toMetadataSnapshot(raw),
    };
}

// The columns an update may change: never the id, the couple, the creator, the creation date or the version.
export function toWishLabelState(
    snapshot: WishLabelSnapshot,
): WishLabelStateColumns {
    return {
        name: snapshot.name,
        color: snapshot.color,
        updatedAt: new Date(snapshot.metadata.updatedAt),
        deletedAt: toDeletedAtColumn(snapshot.metadata.deletedAt),
    };
}
