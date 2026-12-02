import type { WishClaim } from '../models/wish-claim.aggregate';
import type { Wish } from '../models/wish.aggregate';

// A claim is private to the partner who gives (R7, R8): every read is filtered by that partner as ownerId,
// except findByWish, which only feeds the notification of the claimer (R10 to R12) and is never shown to the author.
export abstract class WishClaimRepository {
    // A second live claim of the same wish throws WISH_CLAIM_ALREADY_TAKEN (unique index).
    abstract save(claim: WishClaim): Promise<void>;
    abstract findOwnByWish(
        coupleId: string,
        ownerId: string,
        wishId: string,
    ): Promise<WishClaim | null>;
    abstract findAllOwn(
        coupleId: string,
        ownerId: string,
    ): Promise<ReadonlyArray<WishClaim>>;
    // The wishes the partner claimed: the only source of claimedByMe.
    abstract findClaimedWishIdsOf(
        coupleId: string,
        ownerId: string,
    ): Promise<ReadonlyArray<string>>;
    abstract findByWish(
        coupleId: string,
        wishId: string,
    ): Promise<WishClaim | null>;
    // R12: the claim of a deleted wish goes with it, softly, in the open unit of work, without an event of its own.
    abstract deleteOfWish(wish: Wish): Promise<void>;
}
