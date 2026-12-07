import { Uuid } from '@cocooning/shared-kernel/domain';

export class OutingId extends Uuid {
    static generate(): OutingId {
        return new OutingId(Uuid.generateValue());
    }

    static from(value: string): OutingId {
        return new OutingId(value);
    }
}
