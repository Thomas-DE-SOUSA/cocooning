import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { AuthenticationTestApp } from './authentication-test-app';
import {
    CREDENTIALS_INVALID,
    EMAIL_ADDRESS_A,
    EMAIL_ADDRESS_B,
    isoAfterDays,
    PARTNER_A,
    PARTNER_B,
    PASSWORD,
    PASSWORD_TOO_WEAK,
    PASSWORD_UNCHANGED,
    SESSION_INVALID,
    SESSION_LIFETIME_IN_DAYS,
    SESSION_MISSING,
    sessionOf,
} from './authentication-test-data';

const NEW_PASSWORD = 'a brand new passphrase';

describe('Feature: R8, a partner changes the password with the current one', () => {
    const auth = new AuthenticationTestApp();

    beforeAll(() => auth.start());
    afterAll(() => auth.stop());
    beforeEach(async () => {
        await auth.reset();
        await auth.givenAccount(PARTNER_A, EMAIL_ADDRESS_A);
        await auth.givenAccount(PARTNER_B, EMAIL_ADDRESS_B);
    });

    const openSession = async (emailAddress: string): Promise<string> =>
        sessionOf(await auth.signIn(emailAddress)).sessionToken;

    describe('Scenario: R8, the right current password and an acceptable new one', () => {
        it('answers 200 with a new session of 90 days for this phone', async () => {
            const phone = await openSession(EMAIL_ADDRESS_A);
            const response = await auth.changePassword(
                phone,
                PASSWORD,
                NEW_PASSWORD,
            );
            expect(response).toEqual({
                status: 200,
                body: {
                    userId: PARTNER_A,
                    sessionToken: expect.any(String) as unknown,
                    sessionExpiresAt: isoAfterDays(SESSION_LIFETIME_IN_DAYS),
                },
            });
        });

        it('closes the older sessions and opens the private routes to the new one', async () => {
            const phone = await openSession(EMAIL_ADDRESS_A);
            auth.advanceDays(1);
            const otherPhone = await openSession(EMAIL_ADDRESS_A);
            const { sessionToken } = sessionOf(
                await auth.changePassword(phone, PASSWORD, NEW_PASSWORD),
            );
            await expect(auth.probe(phone)).resolves.toEqual(SESSION_INVALID);
            await expect(auth.probe(otherPhone)).resolves.toEqual(
                SESSION_INVALID,
            );
            await expect(auth.probe(sessionToken)).resolves.toEqual({
                status: 200,
                body: { userId: PARTNER_A },
            });
        });

        it('keeps the session of the other partner open', async () => {
            const other = await openSession(EMAIL_ADDRESS_B);
            await auth.changePassword(
                await openSession(EMAIL_ADDRESS_A),
                PASSWORD,
                NEW_PASSWORD,
            );
            await expect(auth.probe(other)).resolves.toEqual({
                status: 200,
                body: { userId: PARTNER_B },
            });
        });

        it('lets the partner sign in with the new password only', async () => {
            await auth.changePassword(
                await openSession(EMAIL_ADDRESS_A),
                PASSWORD,
                NEW_PASSWORD,
            );
            expect(
                sessionOf(await auth.signIn(EMAIL_ADDRESS_A, NEW_PASSWORD))
                    .userId,
            ).toBe(PARTNER_A);
            await expect(
                auth.signIn(EMAIL_ADDRESS_A, PASSWORD),
            ).resolves.toEqual(CREDENTIALS_INVALID);
        });
    });

    describe('Scenario: R8, R3, a wrong current password', () => {
        it('refuses with 401 like a refused sign-in and keeps the session', async () => {
            const phone = await openSession(EMAIL_ADDRESS_A);
            await expect(
                auth.changePassword(phone, 'not the password', NEW_PASSWORD),
            ).resolves.toEqual(CREDENTIALS_INVALID);
            await expect(auth.probe(phone)).resolves.toEqual({
                status: 200,
                body: { userId: PARTNER_A },
            });
        });
    });

    describe('Scenario: R8, an unusable new password', () => {
        it('refuses a new password of 11 characters with 422', async () => {
            const phone = await openSession(EMAIL_ADDRESS_A);
            await expect(
                auth.changePassword(phone, PASSWORD, 'a'.repeat(11)),
            ).resolves.toEqual(PASSWORD_TOO_WEAK);
        });

        it('refuses the current password as the new one with 422', async () => {
            const phone = await openSession(EMAIL_ADDRESS_A);
            await expect(
                auth.changePassword(phone, PASSWORD, PASSWORD),
            ).resolves.toEqual(PASSWORD_UNCHANGED);
            await expect(auth.probe(phone)).resolves.toEqual({
                status: 200,
                body: { userId: PARTNER_A },
            });
        });
    });

    describe('Scenario: no session cookie', () => {
        it('refuses with 401', async () => {
            const response = await auth
                .unauthenticated()
                .put(ApiRouterEnum.ACCOUNT_PASSWORD_CHANGE, {
                    currentPassword: PASSWORD,
                    newPassword: NEW_PASSWORD,
                });
            expect(response).toEqual(SESSION_MISSING);
        });
    });
});
