import { GroceriesExceptionCodeEnum } from '@cocooning/couple-contract/groceries';
import { GROCERY_AISLE_NAME_MAX_LENGTH } from '@cocooning/couple-shared-kernel/limits';
import { ValueObject } from '@cocooning/shared-kernel/domain';
import { GroceriesException } from '../exceptions/groceries.exception';

type GroceryAisleNameProps = {
    readonly value: string;
};

export class GroceryAisleName extends ValueObject<GroceryAisleNameProps> {
    private constructor(props: GroceryAisleNameProps) {
        super(props);
        Object.freeze(this);
    }

    // R8: what a partner typed, trimmed, never empty, at most GROCERY_AISLE_NAME_MAX_LENGTH signs.
    static create(raw: string): GroceryAisleName {
        const value = raw.trim();
        if (value.length > 0 && value.length <= GROCERY_AISLE_NAME_MAX_LENGTH)
            return new GroceryAisleName({ value });
        throw new GroceriesException({
            code: GroceriesExceptionCodeEnum.GROCERY_AISLE_NAME_INVALID,
            message: 'Invalid grocery aisle name',
            context: { min: 1, max: GROCERY_AISLE_NAME_MAX_LENGTH },
        });
    }

    static from(value: string): GroceryAisleName {
        return new GroceryAisleName({ value });
    }

    get value(): string {
        return this.props.value;
    }
}
