import { AuthenticationExceptionCodeEnum } from '@cocooning/couple-contract/authentication';
import { AuthenticationException } from '../exceptions/authentication.exception';
import type { Account } from '../models/account.aggregate';
import type { AccountRepository } from '../ports/account.repository';
import type { PasswordHasher } from '../ports/password-hasher';
import type { SessionTokenSigner } from '../ports/session-token-signer';
import type { SignInAttemptLimiter } from '../ports/sign-in-attempt-limiter';
import { EmailAddress } from '../value-objects/email-address.vo';

const exception = (
    code: keyof typeof AuthenticationExceptionCodeEnum,
    message: string,
): AuthenticationException => new AuthenticationException({ code, message });

const sessionInvalid = (): AuthenticationException =>
    exception(
        AuthenticationExceptionCodeEnum.AUTHENTICATION_SESSION_INVALID,
        'Session invalid',
    );

export class AuthenticationPreconditionService {
    constructor(
        private readonly accountRepository: AccountRepository,
        private readonly passwordHasher: PasswordHasher,
        private readonly sessionTokenSigner: SessionTokenSigner,
        private readonly signInAttemptLimiter: SignInAttemptLimiter,
    ) {}

    // R1: one account per address.
    async ensureEmailAddressAvailable(
        emailAddress: EmailAddress,
    ): Promise<void> {
        const account = await this.accountRepository.findByEmailAddress(
            emailAddress.value,
        );
        if (account === null) return;
        throw exception(
            AuthenticationExceptionCodeEnum.AUTHENTICATION_ACCOUNT_ALREADY_EXISTS,
            'Account already exists',
        );
    }

    // R3: an unknown address and a wrong password get the same answer, after the same work. R7: five attempts per address.
    async loadAccountByCredentials(
        rawEmailAddress: string,
        password: string,
        now: Date,
    ): Promise<Account> {
        const emailAddress = EmailAddress.normalize(rawEmailAddress);
        if (!this.signInAttemptLimiter.admit(emailAddress, now)) {
            throw exception(
                AuthenticationExceptionCodeEnum.AUTHENTICATION_TOO_MANY_ATTEMPTS,
                'Too many sign-in attempts',
            );
        }
        const account =
            await this.accountRepository.findByEmailAddress(emailAddress);
        const hash = account === null ? null : account.passwordHash;
        const matches = await this.passwordHasher.matches(password, hash);
        if (account === null || !matches) {
            throw exception(
                AuthenticationExceptionCodeEnum.AUTHENTICATION_CREDENTIALS_INVALID,
                'Invalid credentials',
            );
        }
        this.signInAttemptLimiter.forget(emailAddress);
        return account;
    }

    // R8: the current password is checked like a sign-in with the account's address (R3, R7).
    async loadAccountByPassword(
        accountId: string,
        password: string,
        now: Date,
    ): Promise<Account> {
        const account = await this.loadAccount(accountId);
        return this.loadAccountByCredentials(
            account.emailAddress.value,
            password,
            now,
        );
    }

    // R5: a token issued before the last sign-out is worth nothing.
    async loadAccountOfSession(
        sessionToken: string,
        now: Date,
    ): Promise<Account> {
        const claims = await this.sessionTokenSigner.verify(sessionToken, now);
        if (claims === null) throw sessionInvalid();
        const account = await this.accountRepository.findById(claims.userId);
        if (account?.acceptsSession(claims)) return account;
        throw sessionInvalid();
    }

    async loadAccount(accountId: string): Promise<Account> {
        const account = await this.accountRepository.findById(accountId);
        if (account !== null) return account;
        throw sessionInvalid();
    }
}
