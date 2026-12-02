import type { Wish } from '@cocooning/couple-prisma/client';
import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import {
    type WishSnapshot,
    wishDesireRankOf,
} from '@cocooning/couple-server-business-logic/wishlist';
import {
    WishDesireLevelEnum,
    WishStatusEnum,
} from '@cocooning/couple-shared-kernel/enums';
import { toWishPhoto } from './wish-photo-columns';
import {
    toDeletedAtColumn,
    toEnumColumn,
    toMetadataSnapshot,
} from './wishlist-columns';

export type WishRow = Wish;

export type WishStateColumns = {
    readonly title: string;
    readonly priceCents: number | null;
    readonly size: string | null;
    readonly shoeSize: string | null;
    readonly color: string | null;
    readonly link: string | null;
    readonly note: string | null;
    readonly desireLevel: string;
    readonly desireRank: number;
    readonly labelId: string | null;
    readonly photoId: string | null;
    readonly photoContentType: string | null;
    readonly status: string;
    readonly updatedAt: Date;
    readonly deletedAt: Date | null;
};

const CORRUPTED = WishlistExceptionCodeEnum.WISH_DATA_CORRUPTED;

export function toWishSnapshot(raw: WishRow): WishSnapshot {
    return {
        id: raw.id,
        coupleId: raw.coupleId,
        ownerId: raw.ownerId,
        title: raw.title,
        priceCents: raw.priceCents,
        size: raw.size,
        shoeSize: raw.shoeSize,
        color: raw.color,
        link: raw.link,
        note: raw.note,
        desireLevel: toEnumColumn(
            raw.desireLevel,
            WishDesireLevelEnum,
            'WishDesireLevel',
            CORRUPTED,
        ),
        labelId: raw.labelId,
        photo: toWishPhoto(raw),
        status: toEnumColumn(
            raw.status,
            WishStatusEnum,
            'WishStatus',
            CORRUPTED,
        ),
        version: raw.version,
        metadata: toMetadataSnapshot(raw),
    };
}

// The columns an update may change: never the id, the couple, the author, the creation date or the version.
export function toWishState(snapshot: WishSnapshot): WishStateColumns {
    return {
        title: snapshot.title,
        priceCents: snapshot.priceCents,
        size: snapshot.size,
        shoeSize: snapshot.shoeSize,
        color: snapshot.color,
        link: snapshot.link,
        note: snapshot.note,
        desireLevel: snapshot.desireLevel,
        desireRank: wishDesireRankOf(snapshot.desireLevel),
        labelId: snapshot.labelId,
        photoId: snapshot.photo === null ? null : snapshot.photo.photoId,
        photoContentType:
            snapshot.photo === null ? null : snapshot.photo.contentType,
        status: snapshot.status,
        updatedAt: new Date(snapshot.metadata.updatedAt),
        deletedAt: toDeletedAtColumn(snapshot.metadata.deletedAt),
    };
}
