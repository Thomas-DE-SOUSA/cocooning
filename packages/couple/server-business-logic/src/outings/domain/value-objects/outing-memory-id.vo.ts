import { Uuid } from '@cocooning/shared-kernel/domain';

export class OutingMemoryId extends Uuid {
    static generate(): OutingMemoryId {
        return new OutingMemoryId(Uuid.generateValue());
    }

    static from(value: string): OutingMemoryId {
        return new OutingMemoryId(value);
    }
}
