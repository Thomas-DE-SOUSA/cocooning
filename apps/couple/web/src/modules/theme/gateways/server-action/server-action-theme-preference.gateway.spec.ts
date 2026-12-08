import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import { ok } from '@cocooning/shared-kernel/utils';
import {
    type ThemePreference,
    ThemePreferenceEnum,
} from '@/shared/application/theme/theme-preference';
import { ServerActionThemePreferenceGateway } from './server-action-theme-preference.gateway';

describe('Feature: the theme choice through its server action', () => {
    it('sends the choice and gives the answer of the action', async () => {
        const sent: ThemePreference[] = [];
        const gateway = new ServerActionThemePreferenceGateway((preference) => {
            sent.push(preference);
            return Promise.resolve(ok(null));
        });

        expect(await gateway.choose(ThemePreferenceEnum.DARK)).toEqual(
            ok(null),
        );
        expect(sent).toEqual([ThemePreferenceEnum.DARK]);
    });

    it('gives a network error instead of rejecting', async () => {
        const gateway = new ServerActionThemePreferenceGateway(() =>
            Promise.reject(new TypeError('Failed to fetch')),
        );

        expect(await gateway.choose(ThemePreferenceEnum.LIGHT)).toEqual({
            success: false,
            error: expect.objectContaining({
                code: ApiErrorCodeEnum.NETWORK_ERROR,
            }),
        });
    });
});
