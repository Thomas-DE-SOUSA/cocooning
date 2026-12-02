import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { WISH_PRICE_MAX_CENTS } from '@cocooning/couple-shared-kernel/limits';
import { ValueObject } from '@cocooning/shared-kernel/domain';
import { WishlistException } from '../exceptions/wishlist.exception';

type WishPriceProps = {
    readonly cents: number;
};

export class WishPrice extends ValueObject<WishPriceProps> {
    private constructor(props: WishPriceProps) {
        super(props);
        Object.freeze(this);
    }

    // R2: optional, a whole number of euro cents from 0 to WISH_PRICE_MAX_CENTS.
    static create(cents: number | null): WishPrice | null {
        if (cents === null) return null;
        if (
            Number.isInteger(cents) &&
            cents >= 0 &&
            cents <= WISH_PRICE_MAX_CENTS
        )
            return new WishPrice({ cents });
        throw new WishlistException({
            code: WishlistExceptionCodeEnum.WISH_PRICE_INVALID,
            message: 'Invalid wish price',
            context: { min: 0, max: WISH_PRICE_MAX_CENTS },
        });
    }

    static from(cents: number): WishPrice {
        return new WishPrice({ cents });
    }

    get cents(): number {
        return this.props.cents;
    }
}
