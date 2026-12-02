import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import type { DomainEvent } from '@cocooning/shared-kernel/domain';
import { WishlistException } from '../../../domain/exceptions/wishlist.exception';
import { WishLabel } from '../../../domain/models/wish-label.aggregate';
import type { WishLabelSnapshot } from '../../../domain/models/wish-label.aggregate.type';
import { WishLabelRepository } from '../../../domain/ports/wish-label.repository';

const FIRST_VERSION = 1;

const isLiveOf =
    (coupleId: string) =>
    (snapshot: WishLabelSnapshot): boolean =>
        snapshot.coupleId === coupleId && snapshot.metadata.deletedAt === null;

const byCreation = (
    left: WishLabelSnapshot,
    right: WishLabelSnapshot,
): number =>
    left.metadata.createdAt.localeCompare(right.metadata.createdAt) ||
    left.id.localeCompare(right.id);

// Mimics the adapter: optimistic version, outbox, couple and soft delete in the query.
export class WishLabelInMemoryRepository extends WishLabelRepository {
    private snapshots: ReadonlyMap<string, WishLabelSnapshot> = new Map();
    private outbox: ReadonlyArray<DomainEvent> = [];
    private concurrentSave: WishLabel | null = null;

    get persistedEvents(): ReadonlyArray<DomainEvent> {
        return this.outbox;
    }

    get storedSnapshots(): ReadonlyArray<WishLabelSnapshot> {
        return [...this.snapshots.values()];
    }

    seed(label: WishLabel): void {
        this.store(label.toSnapshot());
    }

    simulateConcurrentSave(label: WishLabel): void {
        this.concurrentSave = label;
    }

    override save(label: WishLabel): Promise<void> {
        return Promise.resolve().then(() => this.write(label));
    }

    override findById(
        coupleId: string,
        wishLabelId: string,
    ): Promise<WishLabel | null> {
        const found = this.live(coupleId).find(({ id }) => id === wishLabelId);
        return Promise.resolve(
            found === undefined ? null : this.rebuild(found),
        );
    }

    override findAll(coupleId: string): Promise<ReadonlyArray<WishLabel>> {
        return Promise.resolve(
            this.live(coupleId)
                .sort(byCreation)
                .map((snapshot) => this.rebuild(snapshot)),
        );
    }

    override countLive(coupleId: string): Promise<number> {
        return Promise.resolve(this.live(coupleId).length);
    }

    private live(coupleId: string): WishLabelSnapshot[] {
        return this.storedSnapshots.filter(isLiveOf(coupleId));
    }

    private write(label: WishLabel): void {
        const concurrent = this.concurrentSave;
        this.concurrentSave = null;
        if (concurrent !== null) this.store(concurrent.toSnapshot());
        this.store(label.toSnapshot());
        this.outbox = [...this.outbox, ...label.getDomainEvents()];
    }

    private rebuild(snapshot: WishLabelSnapshot): WishLabel {
        return WishLabel.fromSnapshot(structuredClone(snapshot));
    }

    private store(snapshot: WishLabelSnapshot): void {
        const stored = this.snapshots.get(snapshot.id) ?? null;
        if (stored !== null && stored.version !== snapshot.version) {
            throw new WishlistException({
                code: WishlistExceptionCodeEnum.WISH_LABEL_VERSION_CONFLICT,
                message: 'In-memory WISH_LABEL_VERSION_CONFLICT',
            });
        }
        const version = stored === null ? FIRST_VERSION : stored.version + 1;
        this.snapshots = new Map([
            ...this.snapshots,
            [snapshot.id, structuredClone({ ...snapshot, version })],
        ]);
    }
}
