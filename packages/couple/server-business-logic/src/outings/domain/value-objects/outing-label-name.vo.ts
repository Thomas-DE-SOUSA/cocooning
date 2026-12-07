import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { OUTING_LABEL_NAME_MAX_LENGTH } from '@cocooning/couple-shared-kernel/limits';
import { ValueObject } from '@cocooning/shared-kernel/domain';
import { OutingsException } from '../exceptions/outings.exception';

type OutingLabelNameProps = {
    readonly value: string;
};

export class OutingLabelName extends ValueObject<OutingLabelNameProps> {
    private constructor(props: OutingLabelNameProps) {
        super(props);
        Object.freeze(this);
    }

    // R7: what a partner typed, trimmed, never empty, at most OUTING_LABEL_NAME_MAX_LENGTH signs.
    static create(raw: string): OutingLabelName {
        const value = raw.trim();
        if (value.length > 0 && value.length <= OUTING_LABEL_NAME_MAX_LENGTH)
            return new OutingLabelName({ value });
        throw new OutingsException({
            code: OutingsExceptionCodeEnum.OUTING_LABEL_NAME_INVALID,
            message: 'Invalid outing label name',
            context: { min: 1, max: OUTING_LABEL_NAME_MAX_LENGTH },
        });
    }

    static from(value: string): OutingLabelName {
        return new OutingLabelName({ value });
    }

    get value(): string {
        return this.props.value;
    }
}
