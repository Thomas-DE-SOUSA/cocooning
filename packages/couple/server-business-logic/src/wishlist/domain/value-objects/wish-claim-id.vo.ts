import { Uuid } from '@cocooning/shared-kernel/domain';

export class WishClaimId extends Uuid {
    static generate(): WishClaimId {
        return new WishClaimId(Uuid.generateValue());
    }

    static from(value: string): WishClaimId {
        return new WishClaimId(value);
    }
}
