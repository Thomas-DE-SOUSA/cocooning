import { AuthenticationExceptionCodeEnum } from '@cocooning/couple-contract/authentication';
import { AccountId } from '../../domain/value-objects/account-id.vo';
import {
    AuthenticationTestContext,
    EMAIL_ADDRESS,
    MILLISECONDS_PER_DAY,
    NOW,
    PASSWORD,
    SESSION_LIFETIME_IN_DAYS,
} from '../../__tests__/fixtures/authentication-test.context';
import { FakePasswordHasher } from '../../__tests__/secondary/adapters/fake-password-hasher';

const NEW_PASSWORD = 'a brand new passphrase';
const PARTNER_B_EMAIL = 'partner-b@example.com';
const CHANGED_AT = new Date(NOW.getTime() + MILLISECONDS_PER_DAY);
const UNKNOWN_ACCOUNT_ID = '00000000-0000-7000-8000-0000000000ff';
const SESSION_INVALID = {
    code: AuthenticationExceptionCodeEnum.AUTHENTICATION_SESSION_INVALID,
};

describe('Feature: change my password', () => {
    let ctx: AuthenticationTestContext;

    beforeEach(() => {
        ctx = new AuthenticationTestContext();
    });
    afterEach(() => AccountId.resetForTests());

    const change = (
        userId: string,
        currentPassword: string = PASSWORD,
        newPassword: string = NEW_PASSWORD,
    ) =>
        ctx
            .changePasswordUseCase()
            .execute({ userId }, { currentPassword, newPassword });
    const resolve = (sessionToken: string) =>
        ctx.resolveSessionUseCase().execute({ sessionToken });
    const signIn = (password: string) =>
        ctx.signInUseCase().execute({ emailAddress: EMAIL_ADDRESS, password });

    const expectRefusalChangingNothing = async (
        userId: string,
        currentPassword: string,
        newPassword: string,
        code: string,
    ): Promise<void> => {
        const before = ctx.accountRepository.storedSnapshots;
        await expect(
            change(userId, currentPassword, newPassword),
        ).rejects.toMatchObject({ code });
        expect(ctx.accountRepository.storedSnapshots).toEqual(before);
    };

    describe('Scenario: R8, the right current password and an acceptable new one', () => {
        it('returns a new session of 90 days for this phone', async () => {
            const account = ctx.givenAccount();
            await ctx.givenSessionOf();
            ctx.advanceDays(1);
            await expect(change(account.id.getValue())).resolves.toEqual({
                userId: account.id.getValue(),
                sessionToken: 'session-token-2',
                sessionExpiresAt: new Date(
                    CHANGED_AT.getTime() +
                        SESSION_LIFETIME_IN_DAYS * MILLISECONDS_PER_DAY,
                ),
            });
        });

        it('stores the hash of the new password at the next session version', async () => {
            const account = ctx.givenAccount();
            ctx.advanceDays(1);
            await change(account.id.getValue());
            expect(ctx.accountRepository.storedSnapshots).toEqual([
                {
                    id: account.id.getValue(),
                    emailAddress: EMAIL_ADDRESS,
                    passwordHash: FakePasswordHasher.hashOf(NEW_PASSWORD),
                    sessionVersion: 2,
                    version: 2,
                    metadata: {
                        createdAt: NOW.toISOString(),
                        updatedAt: CHANGED_AT.toISOString(),
                        deletedAt: null,
                    },
                },
            ]);
        });

        it('closes the older sessions and keeps the new one open', async () => {
            const account = ctx.givenAccount();
            const otherPhone = await ctx.givenSessionOf();
            const { sessionToken } = await change(account.id.getValue());
            await expect(resolve(otherPhone)).rejects.toMatchObject(
                SESSION_INVALID,
            );
            await expect(resolve(sessionToken)).resolves.toEqual({
                userId: account.id.getValue(),
            });
        });

        it('keeps the sessions of the other partner', async () => {
            const account = ctx.givenAccount();
            const partnerB = ctx.givenAccount(PARTNER_B_EMAIL);
            const sessionOfB = await ctx.givenSessionOf(PARTNER_B_EMAIL);
            await change(account.id.getValue());
            await expect(resolve(sessionOfB)).resolves.toEqual({
                userId: partnerB.id.getValue(),
            });
        });

        it('lets the partner sign in with the new password only', async () => {
            const account = ctx.givenAccount();
            await change(account.id.getValue());
            await expect(signIn(NEW_PASSWORD)).resolves.toMatchObject({
                userId: account.id.getValue(),
            });
            await expect(signIn(PASSWORD)).rejects.toMatchObject({
                code: AuthenticationExceptionCodeEnum.AUTHENTICATION_CREDENTIALS_INVALID,
            });
        });

        it('forgets the attempts of the address of the account', async () => {
            const account = ctx.givenAccount();
            await change(account.id.getValue());
            expect(ctx.signInAttemptLimiter.forgottenEmailAddresses).toEqual([
                EMAIL_ADDRESS,
            ]);
        });
    });

    describe('Scenario: R8, R3, a wrong current password', () => {
        it('refuses like a refused sign-in and changes nothing', async () => {
            const account = ctx.givenAccount();
            await expectRefusalChangingNothing(
                account.id.getValue(),
                'wrong password!',
                NEW_PASSWORD,
                AuthenticationExceptionCodeEnum.AUTHENTICATION_CREDENTIALS_INVALID,
            );
        });

        it('counts the attempt against the address of the account (R7)', async () => {
            const account = ctx.givenAccount();
            await expect(
                change(account.id.getValue(), 'wrong password!'),
            ).rejects.toMatchObject({
                code: AuthenticationExceptionCodeEnum.AUTHENTICATION_CREDENTIALS_INVALID,
            });
            expect(ctx.signInAttemptLimiter.admittedEmailAddresses).toEqual([
                EMAIL_ADDRESS,
            ]);
            expect(ctx.signInAttemptLimiter.forgottenEmailAddresses).toEqual(
                [],
            );
        });
    });

    describe('Scenario: R8, R7, too many attempts with the address of the account', () => {
        it('refuses even the right current password, without checking it', async () => {
            const account = ctx.givenAccount();
            ctx.signInAttemptLimiter.block(EMAIL_ADDRESS);
            await expectRefusalChangingNothing(
                account.id.getValue(),
                PASSWORD,
                NEW_PASSWORD,
                AuthenticationExceptionCodeEnum.AUTHENTICATION_TOO_MANY_ATTEMPTS,
            );
            expect(ctx.passwordHasher.checkedHashes).toEqual([]);
        });
    });

    describe('Scenario: R8, R2, a new password outside the policy', () => {
        it.each([
            ['11 characters', 'a'.repeat(11)],
            ['129 characters', 'a'.repeat(129)],
        ])(
            'refuses %s with AUTHENTICATION_PASSWORD_TOO_WEAK, without counting an attempt',
            async (_, newPassword) => {
                const account = ctx.givenAccount();
                await expectRefusalChangingNothing(
                    account.id.getValue(),
                    PASSWORD,
                    newPassword,
                    AuthenticationExceptionCodeEnum.AUTHENTICATION_PASSWORD_TOO_WEAK,
                );
                expect(ctx.signInAttemptLimiter.admittedEmailAddresses).toEqual(
                    [],
                );
            },
        );

        it.each([
            ['12 characters', 'a'.repeat(12)],
            ['128 characters', 'a'.repeat(128)],
        ])('accepts %s', async (_, newPassword) => {
            const account = ctx.givenAccount();
            await expect(
                change(account.id.getValue(), PASSWORD, newPassword),
            ).resolves.toMatchObject({ userId: account.id.getValue() });
        });
    });

    describe('Scenario: R8, a new password equal to the current one', () => {
        it('refuses with AUTHENTICATION_PASSWORD_UNCHANGED, without counting an attempt', async () => {
            const account = ctx.givenAccount();
            await expectRefusalChangingNothing(
                account.id.getValue(),
                PASSWORD,
                PASSWORD,
                AuthenticationExceptionCodeEnum.AUTHENTICATION_PASSWORD_UNCHANGED,
            );
            expect(ctx.signInAttemptLimiter.admittedEmailAddresses).toEqual([]);
        });
    });

    describe('Scenario: the account no longer exists', () => {
        it('refuses with AUTHENTICATION_SESSION_INVALID', async () => {
            await expect(change(UNKNOWN_ACCOUNT_ID)).rejects.toMatchObject(
                SESSION_INVALID,
            );
        });
    });

    describe('Scenario: a sign-out races the change on the same account', () => {
        it('refuses the stale one with AUTHENTICATION_ACCOUNT_VERSION_CONFLICT', async () => {
            const account = ctx.givenAccount();
            const rival = (await ctx.accountRepository.findById(
                account.id.getValue(),
            ))!;
            rival.revokeSessions(NOW);
            ctx.accountRepository.simulateConcurrentSave(rival);
            await expect(change(account.id.getValue())).rejects.toMatchObject({
                code: AuthenticationExceptionCodeEnum.AUTHENTICATION_ACCOUNT_VERSION_CONFLICT,
            });
        });
    });
});
