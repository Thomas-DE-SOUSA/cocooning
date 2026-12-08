import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import { ok, type Result } from '@cocooning/shared-kernel/utils';
import type { ThemePreference } from '@/shared/application/theme/theme-preference';
import { ThemePreferenceGateway } from '../ports/theme-preference.gateway';

export class FakeThemePreferenceGateway extends ThemePreferenceGateway {
    private outcome: Result<null, ApiError> = ok(null);
    private readonly recordedChoices: ThemePreference[] = [];

    get choices(): readonly ThemePreference[] {
        return [...this.recordedChoices];
    }

    givenOutcome(outcome: Result<null, ApiError>): void {
        this.outcome = outcome;
    }

    override choose(
        preference: ThemePreference,
    ): Promise<Result<null, ApiError>> {
        this.recordedChoices.push(preference);
        return Promise.resolve(this.outcome);
    }
}
