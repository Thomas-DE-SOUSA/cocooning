import { Outing } from '../../../domain/models/outing.aggregate';
import { UnlocatedOutingRepository } from '../../../domain/ports/unlocated-outing.repository';
import type { OutingInMemoryRepository } from './outing-in-memory.repository';

// Mimics the adapter: live dates of every couple with an address and no position, the oldest first.
export class UnlocatedOutingInMemoryRepository extends UnlocatedOutingRepository {
    constructor(private readonly outings: OutingInMemoryRepository) {
        super();
    }

    override findAll(): Promise<ReadonlyArray<Outing>> {
        return Promise.resolve(
            this.outings.storedSnapshots
                .filter(
                    (snapshot) =>
                        snapshot.metadata.deletedAt === null &&
                        snapshot.address !== null &&
                        snapshot.latitude === null,
                )
                .map((snapshot) =>
                    Outing.fromSnapshot(structuredClone(snapshot)),
                ),
        );
    }
}
