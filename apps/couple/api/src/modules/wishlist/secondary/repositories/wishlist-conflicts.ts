import { violatedUniqueConstraint } from '@cocooning/couple-prisma/errors';
import {
    type WishlistExceptionCode,
    WishlistExceptionCodeEnum,
} from '@cocooning/couple-contract/wishlist';
import { WishlistException } from '@cocooning/couple-server-business-logic/wishlist';

// Two saves read the same version: the second outbox row collides on (aggregate_id, version).
const EVENT_VERSION_CONSTRAINT = 'wishlist_event_aggregate_id_version_key';

export type WishlistConflicts = ReadonlyMap<string, WishlistExceptionCode>;

// A stale save of a row deleted in between finds no live row and collides on the primary key when it creates it again.
export const WISH_CONFLICTS: WishlistConflicts = new Map([
    [EVENT_VERSION_CONSTRAINT, WishlistExceptionCodeEnum.WISH_VERSION_CONFLICT],
    ['wishlist_wish_pkey', WishlistExceptionCodeEnum.WISH_VERSION_CONFLICT],
]);

const CLAIM_UNIQUE_CONSTRAINT = 'wishlist_wish_claim_couple_id_wish_id_key';

// R7: a second live claim of the same wish, written by hand in the migration as a partial unique index.
export const WISH_CLAIM_CONFLICTS: WishlistConflicts = new Map([
    [
        EVENT_VERSION_CONSTRAINT,
        WishlistExceptionCodeEnum.WISH_CLAIM_VERSION_CONFLICT,
    ],
    [
        'wishlist_wish_claim_pkey',
        WishlistExceptionCodeEnum.WISH_CLAIM_VERSION_CONFLICT,
    ],
    [
        CLAIM_UNIQUE_CONSTRAINT,
        WishlistExceptionCodeEnum.WISH_CLAIM_ALREADY_TAKEN,
    ],
]);

export const WISH_LABEL_CONFLICTS: WishlistConflicts = new Map([
    [
        EVENT_VERSION_CONSTRAINT,
        WishlistExceptionCodeEnum.WISH_LABEL_VERSION_CONFLICT,
    ],
    [
        'wishlist_wish_label_pkey',
        WishlistExceptionCodeEnum.WISH_LABEL_VERSION_CONFLICT,
    ],
]);

// No outbox for a gift idea (decision 0067): only a stale save of an idea deleted in between collides.
export const GIFT_IDEA_CONFLICTS: WishlistConflicts = new Map([
    [
        'wishlist_gift_idea_pkey',
        WishlistExceptionCodeEnum.GIFT_IDEA_VERSION_CONFLICT,
    ],
]);

export const wishlistConflict = (code: WishlistExceptionCode) =>
    new WishlistException({
        code,
        message:
            code === WishlistExceptionCodeEnum.WISH_CLAIM_ALREADY_TAKEN
                ? 'The wish is already claimed'
                : 'Changed since it was read',
    });

export function toWishlistConflict(
    error: unknown,
    conflicts: WishlistConflicts,
): WishlistException | null {
    const constraint = violatedUniqueConstraint(error);
    const code =
        constraint === null ? null : (conflicts.get(constraint) ?? null);
    return code === null ? null : wishlistConflict(code);
}
