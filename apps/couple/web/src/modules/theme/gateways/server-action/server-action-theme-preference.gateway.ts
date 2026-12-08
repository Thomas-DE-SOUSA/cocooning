import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import type { Result } from '@cocooning/shared-kernel/utils';
import { runServerAction } from '@/shared/application/server-action/run-server-action';
import type { ThemePreference } from '@/shared/application/theme/theme-preference';
import { ThemePreferenceGateway } from '../ports/theme-preference.gateway';

export type ThemePreferenceChooseAction = (
    preference: ThemePreference,
) => Promise<Result<null, ApiError>>;

const UNREACHABLE: ApiError = {
    code: ApiErrorCodeEnum.NETWORK_ERROR,
    message: 'Theme server action unreachable',
    backendCode: null,
};

export class ServerActionThemePreferenceGateway extends ThemePreferenceGateway {
    constructor(private readonly chooseAction: ThemePreferenceChooseAction) {
        super();
    }

    override choose(
        preference: ThemePreference,
    ): Promise<Result<null, ApiError>> {
        return runServerAction(
            () => this.chooseAction(preference),
            UNREACHABLE,
        );
    }
}
