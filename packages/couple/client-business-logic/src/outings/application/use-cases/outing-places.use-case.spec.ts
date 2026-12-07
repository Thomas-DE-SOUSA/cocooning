import { fail, ok } from '@cocooning/shared-kernel/utils';
import { ApiErrorCodeEnum } from '../../../shared/api-error';
import { FakeOutingPlacesGateway } from '../../../testing/fake-outing-places.gateway';
import { A_PLACE_SUGGESTION_LIST } from '../../../testing/outing-places-fixtures';
import { SearchPlacesUseCase } from './search-places.use-case';

const UNAVAILABLE = {
    code: ApiErrorCodeEnum.UNKNOWN,
    message: 'Place search unavailable',
    backendCode: 'OUTING_PLACE_SEARCH_UNAVAILABLE',
};

describe('Feature: searching a new place from the PWA (R9)', () => {
    let gateway: FakeOutingPlacesGateway;

    beforeEach(() => {
        gateway = new FakeOutingPlacesGateway();
    });

    it('asks for the trimmed search', async () => {
        await expect(
            new SearchPlacesUseCase(gateway).execute(' comptoir paris '),
        ).resolves.toEqual(ok(A_PLACE_SUGGESTION_LIST));
        expect(gateway.calls).toEqual([{ query: 'comptoir paris' }]);
    });

    it('finds nothing, without a call, for a search too short', async () => {
        await expect(
            new SearchPlacesUseCase(gateway).execute(' c '),
        ).resolves.toEqual(ok({ items: [] }));
        expect(gateway.calls).toEqual([]);
    });

    it('returns Photon down unchanged, for « Remplir à la main »', async () => {
        gateway.givenRefusal(UNAVAILABLE);
        await expect(
            new SearchPlacesUseCase(gateway).execute('comptoir'),
        ).resolves.toEqual(fail(UNAVAILABLE));
    });
});
