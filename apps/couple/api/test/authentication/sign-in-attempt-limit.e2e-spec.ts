import {
    SIGN_IN_ATTEMPT_LIMIT,
    SIGN_IN_ATTEMPT_WINDOW_MINUTES,
} from '@cocooning/couple-shared-kernel/limits';
import { AuthenticationTestApp } from './authentication-test-app';
import {
    CREDENTIALS_INVALID,
    EMAIL_ADDRESS_A,
    PARTNER_A,
    PASSWORD,
    sessionOf,
    TOO_MANY_ATTEMPTS,
} from './authentication-test-data';

const WRONG_PASSWORD = 'not the password';
const NEW_PASSWORD = 'a brand new passphrase';

// One after the other: attempts sent together would all be counted before any answer.
const inSequence = (
    count: number,
    attempt: () => Promise<void>,
): Promise<void> =>
    Array.from({ length: count }).reduce<Promise<void>>(
        (previous) => previous.then(attempt),
        Promise.resolve(),
    );

// Each scenario starts a new app: the attempts live in the memory of the API (decision 0064).
describe('Feature: R7, five sign-in attempts per address in fifteen minutes', () => {
    let auth: AuthenticationTestApp;

    beforeEach(async () => {
        auth = new AuthenticationTestApp();
        await auth.start();
        await auth.reset();
        await auth.givenAccount(PARTNER_A, EMAIL_ADDRESS_A);
    });
    afterEach(() => auth.stop());

    const failTimes = (count: number): Promise<void> =>
        inSequence(count, async () => {
            await expect(
                auth.signIn(EMAIL_ADDRESS_A, WRONG_PASSWORD),
            ).resolves.toEqual(CREDENTIALS_INVALID);
        });

    it('refuses the sixth attempt with 429, even with the right password', async () => {
        await failTimes(SIGN_IN_ATTEMPT_LIMIT);
        await expect(auth.signIn(EMAIL_ADDRESS_A)).resolves.toEqual(
            TOO_MANY_ATTEMPTS,
        );
    });

    it('lets the partner in again fifteen minutes after the first attempt', async () => {
        await failTimes(SIGN_IN_ATTEMPT_LIMIT);
        auth.clock.advanceBy(SIGN_IN_ATTEMPT_WINDOW_MINUTES * 60_000);
        expect(sessionOf(await auth.signIn(EMAIL_ADDRESS_A)).userId).toBe(
            PARTNER_A,
        );
    });

    it('counts an unknown address like a known one', async () => {
        await inSequence(SIGN_IN_ATTEMPT_LIMIT, async () => {
            await auth.signIn('nobody@cocooning.test');
        });
        await expect(auth.signIn('Nobody@cocooning.test ')).resolves.toEqual(
            TOO_MANY_ATTEMPTS,
        );
    });

    it('counts a wrong current password given to change it (R8)', async () => {
        const { sessionToken } = sessionOf(await auth.signIn(EMAIL_ADDRESS_A));
        await inSequence(SIGN_IN_ATTEMPT_LIMIT, async () => {
            await expect(
                auth.changePassword(sessionToken, WRONG_PASSWORD, NEW_PASSWORD),
            ).resolves.toEqual(CREDENTIALS_INVALID);
        });
        await expect(
            auth.changePassword(sessionToken, PASSWORD, NEW_PASSWORD),
        ).resolves.toEqual(TOO_MANY_ATTEMPTS);
        await expect(auth.signIn(EMAIL_ADDRESS_A)).resolves.toEqual(
            TOO_MANY_ATTEMPTS,
        );
    });

    it('forgets the failed attempts once the partner signs in', async () => {
        await failTimes(SIGN_IN_ATTEMPT_LIMIT - 1);
        await auth.signIn(EMAIL_ADDRESS_A);
        await failTimes(SIGN_IN_ATTEMPT_LIMIT - 1);
        expect(sessionOf(await auth.signIn(EMAIL_ADDRESS_A)).userId).toBe(
            PARTNER_A,
        );
    });
});
