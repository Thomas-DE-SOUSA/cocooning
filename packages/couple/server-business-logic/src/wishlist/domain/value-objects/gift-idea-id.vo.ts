import { Uuid } from '@cocooning/shared-kernel/domain';

export class GiftIdeaId extends Uuid {
    static generate(): GiftIdeaId {
        return new GiftIdeaId(Uuid.generateValue());
    }

    static from(value: string): GiftIdeaId {
        return new GiftIdeaId(value);
    }
}
