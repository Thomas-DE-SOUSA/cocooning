import type { WishLabel } from '../models/wish-label.aggregate';

// The labels are the couple's (R6): every read is scoped by coupleId and sees only live labels.
export abstract class WishLabelRepository {
    abstract save(label: WishLabel): Promise<void>;
    abstract findById(
        coupleId: string,
        wishLabelId: string,
    ): Promise<WishLabel | null>;
    // In creation order.
    abstract findAll(coupleId: string): Promise<ReadonlyArray<WishLabel>>;
    abstract countLive(coupleId: string): Promise<number>;
}
