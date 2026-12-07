import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { OUTING_FIXED_PRICE_MAX_CENTS } from '@cocooning/couple-shared-kernel/limits';
import { ValueObject } from '@cocooning/shared-kernel/domain';
import { OutingsException } from '../exceptions/outings.exception';

type OutingFixedPriceProps = {
    readonly cents: number;
};

export class OutingFixedPrice extends ValueObject<OutingFixedPriceProps> {
    private constructor(props: OutingFixedPriceProps) {
        super(props);
        Object.freeze(this);
    }

    // R4: optional, a whole number of euro cents per person from 0 (a free entry) to OUTING_FIXED_PRICE_MAX_CENTS.
    static create(cents: number | null): OutingFixedPrice | null {
        if (cents === null) return null;
        if (
            Number.isInteger(cents) &&
            cents >= 0 &&
            cents <= OUTING_FIXED_PRICE_MAX_CENTS
        )
            return new OutingFixedPrice({ cents });
        throw new OutingsException({
            code: OutingsExceptionCodeEnum.OUTING_FIXED_PRICE_INVALID,
            message: 'Invalid outing fixed price',
            context: { min: 0, max: OUTING_FIXED_PRICE_MAX_CENTS },
        });
    }

    static from(cents: number): OutingFixedPrice {
        return new OutingFixedPrice({ cents });
    }

    get cents(): number {
        return this.props.cents;
    }
}
