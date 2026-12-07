import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { OutingLabelKindEnum } from '@cocooning/couple-shared-kernel/enums';
import type { DomainEvent } from '@cocooning/shared-kernel/domain';
import { OutingsException } from '../../../domain/exceptions/outings.exception';
import { OutingLabel } from '../../../domain/models/outing-label.aggregate';
import type { OutingLabelSnapshot } from '../../../domain/models/outing-label.aggregate.type';
import { OutingLabelRepository } from '../../../domain/ports/outing-label.repository';

const FIRST_VERSION = 1;

const isLiveOf =
    (coupleId: string) =>
    (snapshot: OutingLabelSnapshot): boolean =>
        snapshot.coupleId === coupleId && snapshot.metadata.deletedAt === null;

const byCreation = (
    left: OutingLabelSnapshot,
    right: OutingLabelSnapshot,
): number =>
    left.metadata.createdAt.localeCompare(right.metadata.createdAt) ||
    left.id.localeCompare(right.id);

const conflict = (message: string) =>
    new OutingsException({
        code: OutingsExceptionCodeEnum.OUTING_LABEL_VERSION_CONFLICT,
        message,
    });

// Mimics the adapter: optimistic version, outbox, couple, soft delete and the one live Restaurant of a couple.
export class OutingLabelInMemoryRepository extends OutingLabelRepository {
    private snapshots: ReadonlyMap<string, OutingLabelSnapshot> = new Map();
    private outbox: ReadonlyArray<DomainEvent> = [];

    get persistedEvents(): ReadonlyArray<DomainEvent> {
        return this.outbox;
    }

    get storedSnapshots(): ReadonlyArray<OutingLabelSnapshot> {
        return [...this.snapshots.values()];
    }

    seed(label: OutingLabel): void {
        this.store(label.toSnapshot());
    }

    override save(label: OutingLabel): Promise<void> {
        return this.saveAll([label]);
    }

    override saveAll(labels: ReadonlyArray<OutingLabel>): Promise<void> {
        return Promise.resolve().then(() => {
            labels.forEach((label) => this.store(label.toSnapshot()));
            this.outbox = [
                ...this.outbox,
                ...labels.flatMap((label) => label.getDomainEvents()),
            ];
        });
    }

    override findById(
        coupleId: string,
        outingLabelId: string,
    ): Promise<OutingLabel | null> {
        const found = this.live(coupleId).find(
            ({ id }) => id === outingLabelId,
        );
        return Promise.resolve(
            found === undefined ? null : this.rebuild(found),
        );
    }

    override findAll(coupleId: string): Promise<ReadonlyArray<OutingLabel>> {
        return Promise.resolve(
            this.live(coupleId)
                .sort(byCreation)
                .map((snapshot) => this.rebuild(snapshot)),
        );
    }

    override countLive(coupleId: string): Promise<number> {
        return Promise.resolve(this.live(coupleId).length);
    }

    private live(coupleId: string): OutingLabelSnapshot[] {
        return this.storedSnapshots.filter(isLiveOf(coupleId));
    }

    private rebuild(snapshot: OutingLabelSnapshot): OutingLabel {
        return OutingLabel.fromSnapshot(structuredClone(snapshot));
    }

    private ensureOneRestaurant(snapshot: OutingLabelSnapshot): void {
        const other = this.live(snapshot.coupleId).find(
            ({ id, kind }) =>
                kind === OutingLabelKindEnum.RESTAURANT && id !== snapshot.id,
        );
        if (snapshot.kind === OutingLabelKindEnum.RESTAURANT && other)
            throw conflict('In-memory restaurant unique index');
    }

    private store(snapshot: OutingLabelSnapshot): void {
        const stored = this.snapshots.get(snapshot.id) ?? null;
        if (stored !== null && stored.version !== snapshot.version)
            throw conflict('In-memory OUTING_LABEL_VERSION_CONFLICT');
        this.ensureOneRestaurant(snapshot);
        const version = stored === null ? FIRST_VERSION : stored.version + 1;
        this.snapshots = new Map([
            ...this.snapshots,
            [snapshot.id, structuredClone({ ...snapshot, version })],
        ]);
    }
}
