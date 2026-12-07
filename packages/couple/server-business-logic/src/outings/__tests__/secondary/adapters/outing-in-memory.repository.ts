import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import {
    type OutingStatus,
    OutingVisibilityEnum,
} from '@cocooning/couple-shared-kernel/enums';
import type { DomainEvent } from '@cocooning/shared-kernel/domain';
import { OutingsException } from '../../../domain/exceptions/outings.exception';
import { Outing } from '../../../domain/models/outing.aggregate';
import type { OutingSnapshot } from '../../../domain/models/outing.aggregate.type';
import { OutingRepository } from '../../../domain/ports/outing.repository';
import { byOutingOrder } from './outing-order';

const FIRST_VERSION = 1;

const isVisibleTo =
    (readerId: string) =>
    (snapshot: OutingSnapshot): boolean =>
        snapshot.visibility === OutingVisibilityEnum.SHARED ||
        snapshot.ownerId === readerId;

// Mimics the adapter: optimistic version, outbox, couple, soft delete, the secret of R1 and the order in the query.
export class OutingInMemoryRepository extends OutingRepository {
    private snapshots: ReadonlyMap<string, OutingSnapshot> = new Map();
    private outbox: ReadonlyArray<DomainEvent> = [];
    private concurrentSave: Outing | null = null;

    get persistedEvents(): ReadonlyArray<DomainEvent> {
        return this.outbox;
    }

    get storedSnapshots(): ReadonlyArray<OutingSnapshot> {
        return [...this.snapshots.values()];
    }

    seed(outing: Outing): void {
        this.store(outing.toSnapshot());
    }

    simulateConcurrentSave(outing: Outing): void {
        this.concurrentSave = outing;
    }

    override save(outing: Outing): Promise<void> {
        return Promise.resolve().then(() => this.write(outing));
    }

    override findVisibleById(
        coupleId: string,
        readerId: string,
        outingId: string,
    ): Promise<Outing | null> {
        const found = this.visible(coupleId, readerId).find(
            ({ id }) => id === outingId,
        );
        return Promise.resolve(
            found === undefined ? null : this.rebuild(found),
        );
    }

    override findVisibleByStatus(
        coupleId: string,
        readerId: string,
        status: OutingStatus,
    ): Promise<ReadonlyArray<Outing>> {
        return Promise.resolve(
            this.visible(coupleId, readerId)
                .filter((snapshot) => snapshot.status === status)
                .sort(byOutingOrder(status))
                .map((snapshot) => this.rebuild(snapshot)),
        );
    }

    override countVisibleWithLabel(
        coupleId: string,
        readerId: string,
        outingLabelId: string,
    ): Promise<number> {
        return Promise.resolve(
            this.visible(coupleId, readerId).filter(
                ({ labelId }) => labelId === outingLabelId,
            ).length,
        );
    }

    private visible(coupleId: string, readerId: string): OutingSnapshot[] {
        return this.storedSnapshots
            .filter(
                (snapshot) =>
                    snapshot.coupleId === coupleId &&
                    snapshot.metadata.deletedAt === null,
            )
            .filter(isVisibleTo(readerId));
    }

    private write(outing: Outing): void {
        const concurrent = this.concurrentSave;
        this.concurrentSave = null;
        if (concurrent !== null) this.store(concurrent.toSnapshot());
        this.store(outing.toSnapshot());
        this.outbox = [...this.outbox, ...outing.getDomainEvents()];
    }

    private rebuild(snapshot: OutingSnapshot): Outing {
        return Outing.fromSnapshot(structuredClone(snapshot));
    }

    private store(snapshot: OutingSnapshot): void {
        const stored = this.snapshots.get(snapshot.id) ?? null;
        if (stored !== null && stored.version !== snapshot.version) {
            throw new OutingsException({
                code: OutingsExceptionCodeEnum.OUTING_VERSION_CONFLICT,
                message: 'In-memory OUTING_VERSION_CONFLICT',
            });
        }
        const version = stored === null ? FIRST_VERSION : stored.version + 1;
        this.snapshots = new Map([
            ...this.snapshots,
            [snapshot.id, structuredClone({ ...snapshot, version })],
        ]);
    }
}
