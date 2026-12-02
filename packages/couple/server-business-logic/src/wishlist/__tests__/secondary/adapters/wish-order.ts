import type { WishSnapshot } from '../../../domain/models/wish.aggregate.type';
import { wishDesireRankOf } from '../../../domain/services/wish-desire-rank';

// R4, as the adapter's ORDER BY: the desire rank, then the newest first, then the identifier.
export const byWishOrder = (left: WishSnapshot, right: WishSnapshot): number =>
    wishDesireRankOf(left.desireLevel) - wishDesireRankOf(right.desireLevel) ||
    right.metadata.createdAt.localeCompare(left.metadata.createdAt) ||
    right.id.localeCompare(left.id);
