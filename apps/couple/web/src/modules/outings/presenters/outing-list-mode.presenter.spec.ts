import {
    outingListModeHref,
    presentOutingListMode,
} from './outing-list-mode.presenter';

describe('Feature: list or map, kept in the address (R15)', () => {
    it('reads the map from the address, the list otherwise', () => {
        expect(presentOutingListMode({ mode: 'MAP' })).toBe('MAP');
        expect(presentOutingListMode({ mode: 'LIST' })).toBe('LIST');
        expect(presentOutingListMode({ mode: 'GLOBE' })).toBe('LIST');
        expect(presentOutingListMode({})).toBe('LIST');
    });

    it('writes the view with the map, and the view alone for the list', () => {
        expect(outingListModeHref('MINE', 'MAP')).toBe(
            '/dates?view=MINE&mode=MAP',
        );
        expect(outingListModeHref('OURS', 'LIST')).toBe('/dates?view=OURS');
    });
});
