import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import { fail } from '@cocooning/shared-kernel/utils';
import { act, renderHook } from '@testing-library/react';
import { ThemePreferenceEnum } from '@/shared/application/theme/theme-preference';
import { FakeThemePreferenceGateway } from '../gateways/fake/fake-theme-preference.gateway';
import { useThemeChoice } from './use-theme-choice';

function renderThemeChoice(gateway: FakeThemePreferenceGateway) {
    const events: string[] = [];
    const { result } = renderHook(() =>
        useThemeChoice({
            gateway,
            onChosen: () => events.push('chosen'),
            onChooseFailed: (error) => events.push(`failed:${error.code}`),
        }),
    );
    return { result, events };
}

describe('Feature: a partner chooses the theme of this phone', () => {
    it('saves the choice once and reports it', async () => {
        const gateway = new FakeThemePreferenceGateway();
        const { result, events } = renderThemeChoice(gateway);

        await act(async () => result.current.choose(ThemePreferenceEnum.DARK));

        expect(gateway.choices).toEqual([ThemePreferenceEnum.DARK]);
        expect(events).toEqual(['chosen']);
        expect(result.current.isPending).toBe(false);
    });

    it('reports a failure', async () => {
        const failure: ApiError = {
            code: ApiErrorCodeEnum.NETWORK_ERROR,
            message: 'Failed to fetch',
            backendCode: null,
        };
        const gateway = new FakeThemePreferenceGateway();
        gateway.givenOutcome(fail(failure));
        const { result, events } = renderThemeChoice(gateway);

        await act(async () => result.current.choose(ThemePreferenceEnum.LIGHT));

        expect(events).toEqual(['failed:NETWORK_ERROR']);
    });
});
