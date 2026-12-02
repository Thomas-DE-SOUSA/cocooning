import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { WISH_LABEL_NAME_MAX_LENGTH } from '@cocooning/couple-shared-kernel/limits';
import { ValueObject } from '@cocooning/shared-kernel/domain';
import { WishlistException } from '../exceptions/wishlist.exception';

type WishLabelNameProps = {
    readonly value: string;
};

export class WishLabelName extends ValueObject<WishLabelNameProps> {
    private constructor(props: WishLabelNameProps) {
        super(props);
        Object.freeze(this);
    }

    // R6: what a partner typed, trimmed, never empty, at most WISH_LABEL_NAME_MAX_LENGTH signs.
    static create(raw: string): WishLabelName {
        const value = raw.trim();
        if (value.length > 0 && value.length <= WISH_LABEL_NAME_MAX_LENGTH)
            return new WishLabelName({ value });
        throw new WishlistException({
            code: WishlistExceptionCodeEnum.WISH_LABEL_NAME_INVALID,
            message: 'Invalid wish label name',
            context: { min: 1, max: WISH_LABEL_NAME_MAX_LENGTH },
        });
    }

    static from(value: string): WishLabelName {
        return new WishLabelName({ value });
    }

    get value(): string {
        return this.props.value;
    }
}
