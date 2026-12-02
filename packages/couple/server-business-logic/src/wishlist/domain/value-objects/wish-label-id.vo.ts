import { Uuid } from '@cocooning/shared-kernel/domain';

export class WishLabelId extends Uuid {
    static generate(): WishLabelId {
        return new WishLabelId(Uuid.generateValue());
    }

    static from(value: string): WishLabelId {
        return new WishLabelId(value);
    }
}
