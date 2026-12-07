import { presentMapsHref } from './maps-link.presenter';

const ADDRESS = '39 boulevard de Magenta, 75010 Paris';
const IPHONE =
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const SAMSUNG =
    'Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36';

describe('Feature: « Y aller » opens the maps of the phone', () => {
    it('opens Plans on an iPhone', () => {
        expect(presentMapsHref(ADDRESS, IPHONE)).toBe(
            'https://maps.apple.com/?q=39+boulevard+de+Magenta%2C+75010+Paris',
        );
    });

    it.each([
        ['the Samsung', SAMSUNG],
        ['the server, which knows no phone', ''],
    ])('opens Google Maps on %s', (_label, userAgent) => {
        expect(presentMapsHref(ADDRESS, userAgent)).toBe(
            'https://www.google.com/maps/search/?api=1&query=39+boulevard+de+Magenta%2C+75010+Paris',
        );
    });
});
