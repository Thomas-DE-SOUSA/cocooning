import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { WISH_LINK_MAX_LENGTH } from '@cocooning/couple-shared-kernel/limits';
import { ValueObject } from '@cocooning/shared-kernel/domain';
import { WishlistException } from '../exceptions/wishlist.exception';

type WishLinkProps = {
    readonly value: string;
};

const WEB_PROTOCOLS: ReadonlySet<string> = new Set(['http:', 'https:']);

const isWebAddress = (value: string): boolean =>
    URL.canParse(value) && WEB_PROTOCOLS.has(new URL(value).protocol);

export class WishLink extends ValueObject<WishLinkProps> {
    private constructor(props: WishLinkProps) {
        super(props);
        Object.freeze(this);
    }

    // R2: optional, the http(s) address of the page where to buy it, at most WISH_LINK_MAX_LENGTH signs; blank is no link.
    static create(raw: string | null): WishLink | null {
        const value = raw === null ? '' : raw.trim();
        if (value.length === 0) return null;
        if (value.length <= WISH_LINK_MAX_LENGTH && isWebAddress(value))
            return new WishLink({ value });
        throw new WishlistException({
            code: WishlistExceptionCodeEnum.WISH_LINK_INVALID,
            message: 'Invalid wish link',
            context: { max: WISH_LINK_MAX_LENGTH },
        });
    }

    static from(value: string): WishLink {
        return new WishLink({ value });
    }

    get value(): string {
        return this.props.value;
    }
}
