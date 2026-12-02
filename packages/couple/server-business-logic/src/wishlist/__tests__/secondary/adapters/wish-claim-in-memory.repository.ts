import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import type { DomainEvent } from '@cocooning/shared-kernel/domain';
import { WishlistException } from '../../../domain/exceptions/wishlist.exception';
import { WishClaim } from '../../../domain/models/wish-claim.aggregate';
import type { WishClaimSnapshot } from '../../../domain/models/wish-claim.aggregate.type';
import type { Wish } from '../../../domain/models/wish.aggregate';
import { WishClaimRepository } from '../../../domain/ports/wish-claim.repository';

const FIRST_VERSION = 1;

const byCreation = (left: WishClaimSnapshot, right: WishClaimSnapshot) =>
    left.metadata.createdAt.localeCompare(right.metadata.createdAt) ||
    left.id.localeCompare(right.id);

// Mimics the adapter: optimistic version, outbox, the claimer in every read but findByWish, one live claim per wish.
export class WishClaimInMemoryRepository extends WishClaimRepository {
    private snapshots: ReadonlyMap<string, WishClaimSnapshot> = new Map();
    private outbox: ReadonlyArray<DomainEvent> = [];
    private concurrentSave: WishClaim | null = null;

    get persistedEvents(): ReadonlyArray<DomainEvent> {
        return this.outbox;
    }

    get storedSnapshots(): ReadonlyArray<WishClaimSnapshot> {
        return [...this.snapshots.values()];
    }

    seed(claim: WishClaim): void {
        this.store(claim.toSnapshot());
    }

    simulateConcurrentSave(claim: WishClaim): void {
        this.concurrentSave = claim;
    }

    override save(claim: WishClaim): Promise<void> {
        return Promise.resolve().then(() => this.write(claim));
    }

    override findOwnByWish(
        coupleId: string,
        ownerId: string,
        wishId: string,
    ): Promise<WishClaim | null> {
        return this.first(
            this.own(coupleId, ownerId).filter((s) => s.wishId === wishId),
        );
    }

    override findAllOwn(
        coupleId: string,
        ownerId: string,
    ): Promise<ReadonlyArray<WishClaim>> {
        return Promise.resolve(
            this.own(coupleId, ownerId)
                .sort(byCreation)
                .map((snapshot) => this.rebuild(snapshot)),
        );
    }

    override findClaimedWishIdsOf(
        coupleId: string,
        ownerId: string,
    ): Promise<ReadonlyArray<string>> {
        return Promise.resolve(
            this.own(coupleId, ownerId).map(({ wishId }) => wishId),
        );
    }

    override findByWish(
        coupleId: string,
        wishId: string,
    ): Promise<WishClaim | null> {
        return this.first(
            this.live(coupleId).filter((s) => s.wishId === wishId),
        );
    }

    override deleteOfWish(wish: Wish): Promise<void> {
        const { id, coupleId, metadata } = wish.toSnapshot();
        const deleted = this.live(coupleId)
            .filter((snapshot) => snapshot.wishId === id)
            .map((snapshot): [string, WishClaimSnapshot] => [
                snapshot.id,
                {
                    ...snapshot,
                    metadata: {
                        ...snapshot.metadata,
                        updatedAt: metadata.updatedAt,
                        deletedAt: metadata.deletedAt,
                    },
                },
            ]);
        this.snapshots = new Map([...this.snapshots, ...deleted]);
        return Promise.resolve();
    }

    private first(
        snapshots: ReadonlyArray<WishClaimSnapshot>,
    ): Promise<WishClaim | null> {
        const [found] = snapshots;
        return Promise.resolve(
            found === undefined ? null : this.rebuild(found),
        );
    }

    private own(coupleId: string, ownerId: string): WishClaimSnapshot[] {
        return this.live(coupleId).filter((s) => s.ownerId === ownerId);
    }

    private live(coupleId: string): WishClaimSnapshot[] {
        return this.storedSnapshots.filter(
            (snapshot) =>
                snapshot.coupleId === coupleId &&
                snapshot.metadata.deletedAt === null,
        );
    }

    private write(claim: WishClaim): void {
        const concurrent = this.concurrentSave;
        this.concurrentSave = null;
        if (concurrent !== null) this.store(concurrent.toSnapshot());
        this.store(claim.toSnapshot());
        this.outbox = [...this.outbox, ...claim.getDomainEvents()];
    }

    private rebuild(snapshot: WishClaimSnapshot): WishClaim {
        return WishClaim.fromSnapshot(structuredClone(snapshot));
    }

    private store(snapshot: WishClaimSnapshot): void {
        const stored = this.snapshots.get(snapshot.id) ?? null;
        if (stored !== null && stored.version !== snapshot.version) {
            throw new WishlistException({
                code: WishlistExceptionCodeEnum.WISH_CLAIM_VERSION_CONFLICT,
                message: 'In-memory WISH_CLAIM_VERSION_CONFLICT',
            });
        }
        this.ensureNoOtherLiveClaim(snapshot);
        const version = stored === null ? FIRST_VERSION : stored.version + 1;
        this.snapshots = new Map([
            ...this.snapshots,
            [snapshot.id, structuredClone({ ...snapshot, version })],
        ]);
    }

    // The partial unique index (couple_id, wish_id) WHERE deleted_at IS NULL.
    private ensureNoOtherLiveClaim(snapshot: WishClaimSnapshot): void {
        const taken = this.live(snapshot.coupleId).some(
            (other) =>
                other.wishId === snapshot.wishId && other.id !== snapshot.id,
        );
        if (!taken || snapshot.metadata.deletedAt !== null) return;
        throw new WishlistException({
            code: WishlistExceptionCodeEnum.WISH_CLAIM_ALREADY_TAKEN,
            message: 'In-memory WISH_CLAIM_ALREADY_TAKEN',
        });
    }
}
