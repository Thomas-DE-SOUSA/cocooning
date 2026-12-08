import type { ChangePasswordResponse } from '@cocooning/couple-contract/authentication';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { AuthenticationGateway } from '../../domain/ports/authentication.gateway';
import type { ChangePasswordForm } from '../schemas/change-password-form.zod';

// Run by the server action only: the new session token it returns never reaches client code (decisions 0034, 0073).
export class ChangePasswordUseCase {
    constructor(
        private readonly authenticationGateway: AuthenticationGateway,
    ) {}

    execute(
        form: ChangePasswordForm,
    ): Promise<Result<ChangePasswordResponse, ApiError>> {
        return this.authenticationGateway.changePassword({
            currentPassword: form.currentPassword,
            newPassword: form.newPassword,
        });
    }
}
