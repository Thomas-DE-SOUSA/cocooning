import { Uuid } from '@cocooning/shared-kernel/domain';

export class GroceryAisleId extends Uuid {
    static generate(): GroceryAisleId {
        return new GroceryAisleId(Uuid.generateValue());
    }

    static from(value: string): GroceryAisleId {
        return new GroceryAisleId(value);
    }
}
