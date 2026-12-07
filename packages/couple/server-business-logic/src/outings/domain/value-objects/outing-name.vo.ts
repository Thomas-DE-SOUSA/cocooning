import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { OUTING_NAME_MAX_LENGTH } from '@cocooning/couple-shared-kernel/limits';
import { ValueObject } from '@cocooning/shared-kernel/domain';
import { OutingsException } from '../exceptions/outings.exception';

type OutingNameProps = {
    readonly value: string;
};

export class OutingName extends ValueObject<OutingNameProps> {
    private constructor(props: OutingNameProps) {
        super(props);
        Object.freeze(this);
    }

    // R3: required, trimmed, at most OUTING_NAME_MAX_LENGTH signs.
    static create(raw: string): OutingName {
        const value = raw.trim();
        if (value.length > 0 && value.length <= OUTING_NAME_MAX_LENGTH)
            return new OutingName({ value });
        throw new OutingsException({
            code: OutingsExceptionCodeEnum.OUTING_NAME_INVALID,
            message: 'Invalid outing name',
            context: { min: 1, max: OUTING_NAME_MAX_LENGTH },
        });
    }

    static from(value: string): OutingName {
        return new OutingName({ value });
    }

    get value(): string {
        return this.props.value;
    }
}
