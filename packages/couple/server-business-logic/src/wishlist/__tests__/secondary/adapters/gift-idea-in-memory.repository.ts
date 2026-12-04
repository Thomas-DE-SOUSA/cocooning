import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { WishlistException } from '../../../domain/exceptions/wishlist.exception';
import { GiftIdea } from '../../../domain/models/gift-idea.aggregate';
import type { GiftIdeaSnapshot } from '../../../domain/models/gift-idea.aggregate.type';
import { GiftIdeaRepository } from '../../../domain/ports/gift-idea.repository';
import { byGiftIdeaOrder } from './gift-idea-order';

const FIRST_VERSION = 1;

// Mimics the adapter: optimistic version, couple and author in every read, soft delete and the order of the query.
export class GiftIdeaInMemoryRepository extends GiftIdeaRepository {
    private snapshots: ReadonlyMap<string, GiftIdeaSnapshot> = new Map();
    private concurrentSave: GiftIdea | null = null;

    get storedSnapshots(): ReadonlyArray<GiftIdeaSnapshot> {
        return [...this.snapshots.values()];
    }

    seed(giftIdea: GiftIdea): void {
        this.store(giftIdea.toSnapshot());
    }

    simulateConcurrentSave(giftIdea: GiftIdea): void {
        this.concurrentSave = giftIdea;
    }

    override save(giftIdea: GiftIdea): Promise<void> {
        return Promise.resolve().then(() => this.write(giftIdea));
    }

    override findOwnById(
        coupleId: string,
        ownerId: string,
        giftIdeaId: string,
    ): Promise<GiftIdea | null> {
        const found = this.live(coupleId, ownerId).find(
            ({ id }) => id === giftIdeaId,
        );
        return Promise.resolve(
            found === undefined ? null : this.rebuild(found),
        );
    }

    override findAllOwn(
        coupleId: string,
        ownerId: string,
    ): Promise<ReadonlyArray<GiftIdea>> {
        return Promise.resolve(
            this.live(coupleId, ownerId)
                .sort(byGiftIdeaOrder)
                .map((snapshot) => this.rebuild(snapshot)),
        );
    }

    private live(coupleId: string, ownerId: string): GiftIdeaSnapshot[] {
        return this.storedSnapshots.filter(
            (snapshot) =>
                snapshot.coupleId === coupleId &&
                snapshot.ownerId === ownerId &&
                snapshot.metadata.deletedAt === null,
        );
    }

    private write(giftIdea: GiftIdea): void {
        const concurrent = this.concurrentSave;
        this.concurrentSave = null;
        if (concurrent !== null) this.store(concurrent.toSnapshot());
        this.store(giftIdea.toSnapshot());
    }

    private rebuild(snapshot: GiftIdeaSnapshot): GiftIdea {
        return GiftIdea.fromSnapshot(structuredClone(snapshot));
    }

    private store(snapshot: GiftIdeaSnapshot): void {
        const stored = this.snapshots.get(snapshot.id) ?? null;
        if (stored !== null && stored.version !== snapshot.version) {
            throw new WishlistException({
                code: WishlistExceptionCodeEnum.GIFT_IDEA_VERSION_CONFLICT,
                message: 'In-memory GIFT_IDEA_VERSION_CONFLICT',
            });
        }
        const version = stored === null ? FIRST_VERSION : stored.version + 1;
        this.snapshots = new Map([
            ...this.snapshots,
            [snapshot.id, structuredClone({ ...snapshot, version })],
        ]);
    }
}
