import type {
    WishDesireLevel,
    WishStatus,
} from '@cocooning/couple-shared-kernel/enums';
import type { Wish } from '../../domain/models/wish.aggregate';

// The one shape of a wish for both partners: claimedByMe only says whether the reader claimed it,
// so it is always false for the author, whoever claimed it (R7).
export type WishView = {
    readonly wishId: string;
    readonly ownerId: string;
    readonly isOwner: boolean;
    readonly title: string;
    readonly priceCents: number | null;
    readonly size: string | null;
    readonly shoeSize: string | null;
    readonly color: string | null;
    readonly link: string | null;
    readonly note: string | null;
    readonly desireLevel: WishDesireLevel;
    readonly labelId: string | null;
    readonly status: WishStatus;
    readonly claimedByMe: boolean;
    readonly photoId: string | null;
    readonly updatedAt: Date;
};

export const toWishView = (
    wish: Wish,
    readerId: string,
    claimedWishIds: ReadonlyArray<string>,
): WishView => {
    const snapshot = wish.toSnapshot();
    return {
        wishId: snapshot.id,
        ownerId: snapshot.ownerId,
        isOwner: snapshot.ownerId === readerId,
        title: snapshot.title,
        priceCents: snapshot.priceCents,
        size: snapshot.size,
        shoeSize: snapshot.shoeSize,
        color: snapshot.color,
        link: snapshot.link,
        note: snapshot.note,
        desireLevel: snapshot.desireLevel,
        labelId: snapshot.labelId,
        status: snapshot.status,
        claimedByMe: claimedWishIds.includes(snapshot.id),
        photoId: snapshot.photo === null ? null : snapshot.photo.photoId,
        updatedAt: wish.updatedAt,
    };
};

export const toWishViews = (
    wishes: ReadonlyArray<Wish>,
    readerId: string,
    claimedWishIds: ReadonlyArray<string>,
): ReadonlyArray<WishView> =>
    wishes.map((wish) => toWishView(wish, readerId, claimedWishIds));
