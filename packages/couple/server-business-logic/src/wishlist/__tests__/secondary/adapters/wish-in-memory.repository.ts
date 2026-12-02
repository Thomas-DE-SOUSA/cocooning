import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import type { DomainEvent } from '@cocooning/shared-kernel/domain';
import { WishlistException } from '../../../domain/exceptions/wishlist.exception';
import type { WishLabel } from '../../../domain/models/wish-label.aggregate';
import { Wish } from '../../../domain/models/wish.aggregate';
import type { WishSnapshot } from '../../../domain/models/wish.aggregate.type';
import { WishRepository } from '../../../domain/ports/wish.repository';
import { byWishOrder } from './wish-order';

const FIRST_VERSION = 1;

// Mimics the adapter: optimistic version, outbox, couple, soft delete and the order of R4 in the query.
export class WishInMemoryRepository extends WishRepository {
    private snapshots: ReadonlyMap<string, WishSnapshot> = new Map();
    private outbox: ReadonlyArray<DomainEvent> = [];
    private concurrentSave: Wish | null = null;

    get persistedEvents(): ReadonlyArray<DomainEvent> {
        return this.outbox;
    }

    get storedSnapshots(): ReadonlyArray<WishSnapshot> {
        return [...this.snapshots.values()];
    }

    seed(wish: Wish): void {
        this.store(wish.toSnapshot());
    }

    simulateConcurrentSave(wish: Wish): void {
        this.concurrentSave = wish;
    }

    override save(wish: Wish): Promise<void> {
        return Promise.resolve().then(() => this.write(wish));
    }

    override findById(coupleId: string, wishId: string): Promise<Wish | null> {
        const found = this.live(coupleId).find(({ id }) => id === wishId);
        return Promise.resolve(
            found === undefined ? null : this.rebuild(found),
        );
    }

    override findAllOf(
        coupleId: string,
        ownerId: string,
    ): Promise<ReadonlyArray<Wish>> {
        return this.sorted(
            coupleId,
            (snapshot) => snapshot.ownerId === ownerId,
        );
    }

    override findAllOfPartner(
        coupleId: string,
        readerId: string,
    ): Promise<ReadonlyArray<Wish>> {
        return this.sorted(
            coupleId,
            (snapshot) => snapshot.ownerId !== readerId,
        );
    }

    override findByIds(
        coupleId: string,
        wishIds: ReadonlyArray<string>,
    ): Promise<ReadonlyArray<Wish>> {
        return this.sorted(coupleId, (snapshot) =>
            wishIds.includes(snapshot.id),
        );
    }

    override clearLabel(label: WishLabel): Promise<void> {
        const labelId = label.id.getValue();
        const cleared = this.storedSnapshots
            .filter(
                (snapshot) =>
                    snapshot.coupleId === label.coupleId &&
                    snapshot.labelId === labelId,
            )
            .map((snapshot): [string, WishSnapshot] => [
                snapshot.id,
                { ...snapshot, labelId: null },
            ]);
        this.snapshots = new Map([...this.snapshots, ...cleared]);
        return Promise.resolve();
    }

    private sorted(
        coupleId: string,
        keep: (snapshot: WishSnapshot) => boolean,
    ): Promise<ReadonlyArray<Wish>> {
        return Promise.resolve(
            this.live(coupleId)
                .filter(keep)
                .sort(byWishOrder)
                .map((snapshot) => this.rebuild(snapshot)),
        );
    }

    private live(coupleId: string): WishSnapshot[] {
        return this.storedSnapshots.filter(
            (snapshot) =>
                snapshot.coupleId === coupleId &&
                snapshot.metadata.deletedAt === null,
        );
    }

    private write(wish: Wish): void {
        const concurrent = this.concurrentSave;
        this.concurrentSave = null;
        if (concurrent !== null) this.store(concurrent.toSnapshot());
        this.store(wish.toSnapshot());
        this.outbox = [...this.outbox, ...wish.getDomainEvents()];
    }

    private rebuild(snapshot: WishSnapshot): Wish {
        return Wish.fromSnapshot(structuredClone(snapshot));
    }

    private store(snapshot: WishSnapshot): void {
        const stored = this.snapshots.get(snapshot.id) ?? null;
        if (stored !== null && stored.version !== snapshot.version) {
            throw new WishlistException({
                code: WishlistExceptionCodeEnum.WISH_VERSION_CONFLICT,
                message: 'In-memory WISH_VERSION_CONFLICT',
            });
        }
        const version = stored === null ? FIRST_VERSION : stored.version + 1;
        this.snapshots = new Map([
            ...this.snapshots,
            [snapshot.id, structuredClone({ ...snapshot, version })],
        ]);
    }
}
