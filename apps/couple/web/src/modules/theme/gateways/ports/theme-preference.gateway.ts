import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ThemePreference } from '@/shared/application/theme/theme-preference';

export abstract class ThemePreferenceGateway {
    abstract choose(
        preference: ThemePreference,
    ): Promise<Result<null, ApiError>>;
}
