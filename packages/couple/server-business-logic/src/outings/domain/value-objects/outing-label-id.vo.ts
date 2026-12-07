import { Uuid } from '@cocooning/shared-kernel/domain';

export class OutingLabelId extends Uuid {
    static generate(): OutingLabelId {
        return new OutingLabelId(Uuid.generateValue());
    }

    static from(value: string): OutingLabelId {
        return new OutingLabelId(value);
    }
}
