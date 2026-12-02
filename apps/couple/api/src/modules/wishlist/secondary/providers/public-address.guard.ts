import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { WishlistException } from '@cocooning/couple-server-business-logic/wishlist';
import { lookup } from 'node:dns/promises';
import { isBlockedAddress } from './blocked-address-ranges';

export type ResolvedAddress = { readonly address: string };
export type AddressLookup = (
    hostname: string,
) => Promise<ReadonlyArray<ResolvedAddress>>;

const WEB_PROTOCOLS: ReadonlyArray<string> = ['http:', 'https:'];

const systemLookup: AddressLookup = (hostname) =>
    lookup(hostname, { all: true, verbatim: true });

const forbidden = (): WishlistException =>
    new WishlistException({
        code: WishlistExceptionCodeEnum.WISH_LINK_FORBIDDEN,
        message: 'The address may not be read',
    });

const unreadable = (): WishlistException =>
    new WishlistException({
        code: WishlistExceptionCodeEnum.WISH_LINK_UNREADABLE,
        message: 'The address could not be read',
    });

// Decision 0061: an address of the couple is read only if it is http(s) and every address its host resolves to is
// public. Checked again at each redirect by GuardedFetch. The fetch resolves the host a second time: a DNS rebinding
// between the two is the risk accepted for two users (decision P1).
export class PublicAddressGuard {
    constructor(
        private readonly lookupAddresses: AddressLookup = systemLookup,
    ) {}

    async ensurePublic(url: URL): Promise<void> {
        if (!WEB_PROTOCOLS.includes(url.protocol)) throw forbidden();
        const addresses = await this.resolve(
            url.hostname.replace(/^\[|\]$/g, ''),
        );
        if (addresses.length === 0) throw unreadable();
        if (addresses.some(({ address }) => isBlockedAddress(address))) {
            throw forbidden();
        }
    }

    private async resolve(
        hostname: string,
    ): Promise<ReadonlyArray<ResolvedAddress>> {
        try {
            return await this.lookupAddresses(hostname);
        } catch {
            // An unknown host is an address that cannot be read, never a reason to try another way.
            throw unreadable();
        }
    }
}
