import type { WishLabel } from '../models/wish-label.aggregate';
import type { Wish } from '../models/wish.aggregate';

// No read of a wish ever joins its claim (decision 0061): the author's answers stay the same whether it is claimed or not (R7).
// Every list comes in the order of R4: HIGH, MEDIUM, LOW, then the newest first.
export abstract class WishRepository {
    abstract save(wish: Wish): Promise<void>;
    abstract findById(coupleId: string, wishId: string): Promise<Wish | null>;
    // R1: the wishes of their author.
    abstract findAllOf(
        coupleId: string,
        ownerId: string,
    ): Promise<ReadonlyArray<Wish>>;
    // R1: « Ses envies », the wishes of the couple the reader did not write.
    abstract findAllOfPartner(
        coupleId: string,
        readerId: string,
    ): Promise<ReadonlyArray<Wish>>;
    abstract findByIds(
        coupleId: string,
        wishIds: ReadonlyArray<string>,
    ): Promise<ReadonlyArray<Wish>>;
    // R6: the wishes of the label's couple that carry it lose it, in one statement of the open unit of work, versions untouched.
    abstract clearLabel(label: WishLabel): Promise<void>;
}
