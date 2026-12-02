import { Uuid } from '@cocooning/shared-kernel/domain';

export class WishId extends Uuid {
    static generate(): WishId {
        return new WishId(Uuid.generateValue());
    }

    static from(value: string): WishId {
        return new WishId(value);
    }
}
