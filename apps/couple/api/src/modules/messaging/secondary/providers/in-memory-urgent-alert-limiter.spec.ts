import { MessagingExceptionCodeEnum } from '@cocooning/couple-contract/messaging';
import { URGENT_ALERT_MIN_INTERVAL_MS } from '@cocooning/couple-server-business-logic/messaging';
import { InMemoryUrgentAlertLimiter } from './in-memory-urgent-alert-limiter';

const COUPLE = 'c0000000-0000-7000-8000-0000000000c1';
const OTHER_COUPLE = 'c0000000-0000-7000-8000-0000000000c2';
const PARTNER = 'a0000000-0000-7000-8000-00000000000a';
const OTHER_PARTNER = 'b0000000-0000-7000-8000-00000000000b';
const START = new Date('2026-12-10T10:00:00.000Z');
const after = (milliseconds: number): Date =>
    new Date(START.getTime() + milliseconds);
const TOO_SOON = { code: MessagingExceptionCodeEnum.URGENT_ALERT_TOO_SOON };

describe('Feature: R20, one urgent alert per partner every ten seconds', () => {
    let limiter: InMemoryUrgentAlertLimiter;

    beforeEach(() => {
        limiter = new InMemoryUrgentAlertLimiter();
        limiter.admit(COUPLE, PARTNER, START);
    });

    it('refuses the partner one millisecond before ten seconds, with the second left', () => {
        expect(() =>
            limiter.admit(
                COUPLE,
                PARTNER,
                after(URGENT_ALERT_MIN_INTERVAL_MS - 1),
            ),
        ).toThrow(
            expect.objectContaining({
                ...TOO_SOON,
                context: { secondsLeft: 1 },
            }),
        );
    });

    it('admits the partner at ten seconds and counts again from then', () => {
        limiter.admit(COUPLE, PARTNER, after(URGENT_ALERT_MIN_INTERVAL_MS));
        expect(() =>
            limiter.admit(
                COUPLE,
                PARTNER,
                after(2 * URGENT_ALERT_MIN_INTERVAL_MS - 1),
            ),
        ).toThrow(expect.objectContaining(TOO_SOON));
    });

    it('counts each partner of each couple on its own', () => {
        expect(() => limiter.admit(COUPLE, OTHER_PARTNER, START)).not.toThrow();
        expect(() => limiter.admit(OTHER_COUPLE, PARTNER, START)).not.toThrow();
    });
});
