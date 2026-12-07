import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { OUTING_LINK_MAX_LENGTH } from '@cocooning/couple-shared-kernel/limits';
import { ValueObject } from '@cocooning/shared-kernel/domain';
import { OutingsException } from '../exceptions/outings.exception';

type OutingLinkProps = {
    readonly value: string;
};

const WEB_PROTOCOLS: ReadonlySet<string> = new Set(['http:', 'https:']);

const isWebAddress = (value: string): boolean =>
    URL.canParse(value) && WEB_PROTOCOLS.has(new URL(value).protocol);

export class OutingLink extends ValueObject<OutingLinkProps> {
    private constructor(props: OutingLinkProps) {
        super(props);
        Object.freeze(this);
    }

    // R3: optional, an http(s) address of at most OUTING_LINK_MAX_LENGTH signs, as the link of a wish; blank is no link.
    static create(raw: string | null): OutingLink | null {
        const value = raw === null ? '' : raw.trim();
        if (value.length === 0) return null;
        if (value.length <= OUTING_LINK_MAX_LENGTH && isWebAddress(value))
            return new OutingLink({ value });
        throw new OutingsException({
            code: OutingsExceptionCodeEnum.OUTING_LINK_INVALID,
            message: 'Invalid outing link',
            context: { max: OUTING_LINK_MAX_LENGTH },
        });
    }

    static from(value: string): OutingLink {
        return new OutingLink({ value });
    }

    get value(): string {
        return this.props.value;
    }
}
