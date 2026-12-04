import type { GiftIdea } from '../models/gift-idea.aggregate';

// A gift idea is private to its author (R13, decision 0067): every read is filtered by coupleId and by the reader as
// ownerId, so the other partner finds nothing. No read ever joins a wish or a claim.
export abstract class GiftIdeaRepository {
    abstract save(giftIdea: GiftIdea): Promise<void>;
    abstract findOwnById(
        coupleId: string,
        ownerId: string,
        giftIdeaId: string,
    ): Promise<GiftIdea | null>;
    // « Mes idées »: the ideas not planned first, then the order of R4 (HIGH, MEDIUM, LOW, the newest first).
    abstract findAllOwn(
        coupleId: string,
        ownerId: string,
    ): Promise<ReadonlyArray<GiftIdea>>;
}
