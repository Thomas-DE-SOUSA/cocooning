import {
    SIGN_IN_ATTEMPT_LIMIT,
    SIGN_IN_ATTEMPT_WINDOW_MINUTES,
} from '@cocooning/couple-shared-kernel/limits';
import { InMemorySignInAttemptLimiter } from './in-memory-sign-in-attempt-limiter';

const ADDRESS = 'thomas@cocooning.test';
const START = new Date('2026-12-04T10:00:00.000Z');
const minutesAfterStart = (minutes: number): Date =>
    new Date(START.getTime() + minutes * 60_000);

const admitAll = (
    limiter: InMemorySignInAttemptLimiter,
    count: number,
    at: Date,
): ReadonlyArray<boolean> =>
    Array.from({ length: count }, () => limiter.admit(ADDRESS, at));

describe('Feature: R7, five sign-in attempts per address in fifteen minutes', () => {
    let limiter: InMemorySignInAttemptLimiter;

    beforeEach(() => {
        limiter = new InMemorySignInAttemptLimiter();
    });

    it('admits five attempts and refuses the sixth', () => {
        expect(admitAll(limiter, SIGN_IN_ATTEMPT_LIMIT + 1, START)).toEqual([
            true,
            true,
            true,
            true,
            true,
            false,
        ]);
    });

    it('does not count a refused attempt', () => {
        admitAll(limiter, SIGN_IN_ATTEMPT_LIMIT, START);
        admitAll(limiter, 3, minutesAfterStart(10));
        const afterWindow = minutesAfterStart(SIGN_IN_ATTEMPT_WINDOW_MINUTES);
        expect(limiter.admit(ADDRESS, afterWindow)).toBe(true);
    });

    it('refuses until the oldest attempt is fifteen minutes old', () => {
        limiter.admit(ADDRESS, START);
        admitAll(limiter, SIGN_IN_ATTEMPT_LIMIT - 1, minutesAfterStart(5));
        const justBefore = new Date(
            minutesAfterStart(SIGN_IN_ATTEMPT_WINDOW_MINUTES).getTime() - 1,
        );
        expect(limiter.admit(ADDRESS, justBefore)).toBe(false);
        expect(
            limiter.admit(
                ADDRESS,
                minutesAfterStart(SIGN_IN_ATTEMPT_WINDOW_MINUTES),
            ),
        ).toBe(true);
    });

    it('counts each address on its own', () => {
        admitAll(limiter, SIGN_IN_ATTEMPT_LIMIT, START);
        expect(limiter.admit('pauline@cocooning.test', START)).toBe(true);
    });

    it('starts again from zero once an address is forgotten', () => {
        admitAll(limiter, SIGN_IN_ATTEMPT_LIMIT, START);
        limiter.forget(ADDRESS);
        expect(limiter.admit(ADDRESS, START)).toBe(true);
    });
});
