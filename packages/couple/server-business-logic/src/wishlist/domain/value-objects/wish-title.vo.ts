import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { WISH_TITLE_MAX_LENGTH } from '@cocooning/couple-shared-kernel/limits';
import { ValueObject } from '@cocooning/shared-kernel/domain';
import { WishlistException } from '../exceptions/wishlist.exception';

type WishTitleProps = {
    readonly value: string;
};

export class WishTitle extends ValueObject<WishTitleProps> {
    private constructor(props: WishTitleProps) {
        super(props);
        Object.freeze(this);
    }

    // R2: what the author typed, trimmed, never empty, at most WISH_TITLE_MAX_LENGTH signs.
    static create(raw: string): WishTitle {
        const value = raw.trim();
        if (value.length > 0 && value.length <= WISH_TITLE_MAX_LENGTH)
            return new WishTitle({ value });
        throw new WishlistException({
            code: WishlistExceptionCodeEnum.WISH_TITLE_INVALID,
            message: 'Invalid wish title',
            context: { min: 1, max: WISH_TITLE_MAX_LENGTH },
        });
    }

    static from(value: string): WishTitle {
        return new WishTitle({ value });
    }

    get value(): string {
        return this.props.value;
    }
}
