import type { OutingLabel } from '../models/outing-label.aggregate';

// The labels are the couple's (R7): every read is scoped by coupleId and sees only live labels.
export abstract class OutingLabelRepository {
    // One live Restaurant per couple: a second throws OUTING_LABEL_VERSION_CONFLICT (partial unique index).
    abstract save(label: OutingLabel): Promise<void>;
    // The starter set, new labels only, in one transaction with their events; nothing for an empty list.
    abstract saveAll(labels: ReadonlyArray<OutingLabel>): Promise<void>;
    abstract findById(
        coupleId: string,
        outingLabelId: string,
    ): Promise<OutingLabel | null>;
    // In creation order.
    abstract findAll(coupleId: string): Promise<ReadonlyArray<OutingLabel>>;
    abstract countLive(coupleId: string): Promise<number>;
}
