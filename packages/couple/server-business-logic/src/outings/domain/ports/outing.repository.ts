import type { OutingStatus } from '@cocooning/couple-shared-kernel/enums';
import type { Outing } from '../models/outing.aggregate';

// R1, decision 0069: the secret holds at the read. Every read is filtered by the query, never in memory: a shared date,
// or a private date of the reader; the other partner's private dates are never found nor counted.
export abstract class OutingRepository {
    abstract save(outing: Outing): Promise<void>;
    abstract findVisibleById(
        coupleId: string,
        readerId: string,
        outingId: string,
    ): Promise<Outing | null>;
    // PLANNED: the newest first; DONE, « Souvenirs »: the most recent memory first (byLatestMemory).
    abstract findVisibleByStatus(
        coupleId: string,
        readerId: string,
        status: OutingStatus,
    ): Promise<ReadonlyArray<Outing>>;
    // R8: the live dates the reader sees that carry the label.
    abstract countVisibleWithLabel(
        coupleId: string,
        readerId: string,
        outingLabelId: string,
    ): Promise<number>;
}
