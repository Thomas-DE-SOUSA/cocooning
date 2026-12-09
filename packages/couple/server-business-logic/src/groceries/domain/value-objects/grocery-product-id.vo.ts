import { Uuid } from '@cocooning/shared-kernel/domain';

export class GroceryProductId extends Uuid {
    static generate(): GroceryProductId {
        return new GroceryProductId(Uuid.generateValue());
    }

    static from(value: string): GroceryProductId {
        return new GroceryProductId(value);
    }
}
