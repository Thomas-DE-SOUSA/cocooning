import type { PartnerContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import type { AccountRepository } from '../../domain/ports/account.repository';
import type { PasswordHasher } from '../../domain/ports/password-hasher';
import type { SessionTokenSigner } from '../../domain/ports/session-token-signer';
import type { AuthenticationPreconditionService } from '../../domain/services/authentication-precondition.service';
import { PasswordPolicyValidator } from '../../domain/services/password-policy.validator';
import {
    type SessionView,
    toSessionView,
} from '../mappers/session-view.mapper';

export type ChangePasswordCommand = {
    readonly currentPassword: string;
    readonly newPassword: string;
};

// R8: every older session closes; the phone that changed the password gets a new one, like a sign-in (R4).
export class ChangePasswordUseCase {
    constructor(
        private readonly accountRepository: AccountRepository,
        private readonly authenticationPreconditionService: AuthenticationPreconditionService,
        private readonly passwordHasher: PasswordHasher,
        private readonly sessionTokenSigner: SessionTokenSigner,
        private readonly dateTimeProvider: DateTimeProvider,
        private readonly sessionLifetimeInDays: number,
    ) {}

    async execute(
        context: PartnerContext,
        command: ChangePasswordCommand,
    ): Promise<SessionView> {
        PasswordPolicyValidator.ensureAcceptable(command.newPassword);
        PasswordPolicyValidator.ensureChanged(
            command.currentPassword,
            command.newPassword,
        );
        const now = this.dateTimeProvider.now();
        const account =
            await this.authenticationPreconditionService.loadAccountByPassword(
                context.userId,
                command.currentPassword,
                now,
            );
        account.changePassword(
            await this.passwordHasher.hash(command.newPassword),
            now,
        );
        await this.accountRepository.save(account);
        const claims = account.openSession(now, this.sessionLifetimeInDays);
        const sessionToken = await this.sessionTokenSigner.sign(claims);
        return toSessionView(claims, sessionToken);
    }
}
