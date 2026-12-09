import { GroceriesExceptionCodeEnum } from '@cocooning/couple-contract/groceries';
import { GROCERY_PRODUCT_NAME_MAX_LENGTH } from '@cocooning/couple-shared-kernel/limits';
import { ValueObject } from '@cocooning/shared-kernel/domain';
import { GroceriesException } from '../exceptions/groceries.exception';
import { normalizeGroceryName } from './normalize-grocery-name';

type GroceryProductNameProps = {
    readonly value: string;
};

export class GroceryProductName extends ValueObject<GroceryProductNameProps> {
    private constructor(props: GroceryProductNameProps) {
        super(props);
        Object.freeze(this);
    }

    // R6: what a partner typed, trimmed, never empty, at most GROCERY_PRODUCT_NAME_MAX_LENGTH signs.
    static create(raw: string): GroceryProductName {
        const value = raw.trim();
        if (value.length > 0 && value.length <= GROCERY_PRODUCT_NAME_MAX_LENGTH)
            return new GroceryProductName({ value });
        throw new GroceriesException({
            code: GroceriesExceptionCodeEnum.GROCERY_PRODUCT_NAME_INVALID,
            message: 'Invalid grocery product name',
            context: { min: 1, max: GROCERY_PRODUCT_NAME_MAX_LENGTH },
        });
    }

    static from(value: string): GroceryProductName {
        return new GroceryProductName({ value });
    }

    get value(): string {
        return this.props.value;
    }

    // R6: the name without capitals nor accents, unique in the couple.
    get normalized(): string {
        return normalizeGroceryName(this.props.value);
    }
}
