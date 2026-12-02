import type { WishClaim } from '@cocooning/couple-prisma/client';
import type { WishClaimSnapshot } from '@cocooning/couple-server-business-logic/wishlist';
import { toDeletedAtColumn, toMetadataSnapshot } from './wishlist-columns';

export type WishClaimRow = WishClaim;

export type WishClaimStateColumns = {
    readonly purchased: boolean;
    readonly updatedAt: Date;
    readonly deletedAt: Date | null;
};

export function toWishClaimSnapshot(raw: WishClaimRow): WishClaimSnapshot {
    return {
        id: raw.id,
        coupleId: raw.coupleId,
        ownerId: raw.ownerId,
        wishId: raw.wishId,
        purchased: raw.purchased,
        version: raw.version,
        metadata: toMetadataSnapshot(raw),
    };
}

// The columns an update may change: the box and the dates, never the giver nor the wish.
export function toWishClaimState(
    snapshot: WishClaimSnapshot,
): WishClaimStateColumns {
    return {
        purchased: snapshot.purchased,
        updatedAt: new Date(snapshot.metadata.updatedAt),
        deletedAt: toDeletedAtColumn(snapshot.metadata.deletedAt),
    };
}
