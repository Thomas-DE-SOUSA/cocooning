import type { GiftIdeaSnapshot } from '../../../domain/models/gift-idea.aggregate.type';
import { wishDesireRankOf } from '../../../domain/services/wish-desire-rank';

// As the adapter's ORDER BY: the ideas not planned first, then the desire rank, the newest first, the identifier.
export const byGiftIdeaOrder = (
    left: GiftIdeaSnapshot,
    right: GiftIdeaSnapshot,
): number =>
    Number(left.planned) - Number(right.planned) ||
    wishDesireRankOf(left.desireLevel) - wishDesireRankOf(right.desireLevel) ||
    right.metadata.createdAt.localeCompare(left.metadata.createdAt) ||
    right.id.localeCompare(left.id);
