import type { GiftIdea } from '@cocooning/couple-prisma/client';
import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import {
    type GiftIdeaSnapshot,
    wishDesireRankOf,
} from '@cocooning/couple-server-business-logic/wishlist';
import { WishDesireLevelEnum } from '@cocooning/couple-shared-kernel/enums';
import { toStoredPhoto } from './wish-photo-columns';
import {
    toDeletedAtColumn,
    toEnumColumn,
    toMetadataSnapshot,
} from './wishlist-columns';

export type GiftIdeaRow = GiftIdea;

export type GiftIdeaStateColumns = {
    readonly title: string;
    readonly priceCents: number | null;
    readonly size: string | null;
    readonly shoeSize: string | null;
    readonly color: string | null;
    readonly link: string | null;
    readonly note: string | null;
    readonly desireLevel: string;
    readonly desireRank: number;
    readonly photoId: string | null;
    readonly photoContentType: string | null;
    readonly planned: boolean;
    readonly purchased: boolean;
    readonly updatedAt: Date;
    readonly deletedAt: Date | null;
};

const CORRUPTED = WishlistExceptionCodeEnum.GIFT_IDEA_DATA_CORRUPTED;

export function toGiftIdeaSnapshot(raw: GiftIdeaRow): GiftIdeaSnapshot {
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
        photo: toStoredPhoto(raw, CORRUPTED),
        planned: raw.planned,
        purchased: raw.purchased,
        version: raw.version,
        metadata: toMetadataSnapshot(raw),
    };
}

// The columns an update may change: never the id, the couple, the author, the creation date or the version.
export function toGiftIdeaState(
    snapshot: GiftIdeaSnapshot,
): GiftIdeaStateColumns {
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
        photoId: snapshot.photo === null ? null : snapshot.photo.photoId,
        photoContentType:
            snapshot.photo === null ? null : snapshot.photo.contentType,
        planned: snapshot.planned,
        purchased: snapshot.purchased,
        updatedAt: new Date(snapshot.metadata.updatedAt),
        deletedAt: toDeletedAtColumn(snapshot.metadata.deletedAt),
    };
}
