import { isBlockedAddress } from './blocked-address-ranges';

describe('Feature: the ranges the API never fetches (decision 0061)', () => {
    it.each([
        ['an empty string', ''],
        ['a host name', 'shop.example'],
    ])('refuses %s, which is not an IP address', (_label, value) => {
        expect(isBlockedAddress(value)).toBe(true);
    });

    it.each([
        ['the last address before 10/8', '9.255.255.255'],
        ['the first address after 100.64/10', '100.128.0.0'],
        ['the first address after 172.16/12', '172.32.0.0'],
        ['a global IPv6 address', '2a00:1450:4007:80e::200e'],
    ])('lets through %s', (_label, address) => {
        expect(isBlockedAddress(address)).toBe(false);
    });
});
