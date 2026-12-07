import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { OUTING_ADDRESS_MAX_LENGTH } from '@cocooning/couple-shared-kernel/limits';
import { ValueObject } from '@cocooning/shared-kernel/domain';
import { OutingsException } from '../exceptions/outings.exception';

type OutingAddressProps = {
    readonly value: string;
    readonly countryCode: string | null;
};

const COUNTRY_CODE = /^[A-Z]{2}$/;

const invalidAddress = () =>
    new OutingsException({
        code: OutingsExceptionCodeEnum.OUTING_ADDRESS_INVALID,
        message: 'Invalid outing address',
        context: { max: OUTING_ADDRESS_MAX_LENGTH },
    });

const toCountryCode = (raw: string | null): string | null => {
    if (raw === null) return null;
    const code = raw.toUpperCase();
    if (COUNTRY_CODE.test(code)) return code;
    throw invalidAddress();
};

export class OutingAddress extends ValueObject<OutingAddressProps> {
    private constructor(props: OutingAddressProps) {
        super(props);
        Object.freeze(this);
    }

    // R3, R10: optional, trimmed, at most OUTING_ADDRESS_MAX_LENGTH signs; the ISO country of a place found, if known.
    // Without an address, a country means nothing and is dropped.
    static create(
        raw: string | null,
        countryCode: string | null,
    ): OutingAddress | null {
        const value = raw === null ? '' : raw.trim();
        if (value.length === 0) return null;
        if (value.length > OUTING_ADDRESS_MAX_LENGTH) throw invalidAddress();
        return new OutingAddress({
            value,
            countryCode: toCountryCode(countryCode),
        });
    }

    static from(value: string, countryCode: string | null): OutingAddress {
        return new OutingAddress({ value, countryCode });
    }

    get value(): string {
        return this.props.value;
    }

    get countryCode(): string | null {
        return this.props.countryCode;
    }
}
