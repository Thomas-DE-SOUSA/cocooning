import { URGENT_ALERT_MIN_INTERVAL_MS } from '@cocooning/couple-shared-kernel/limits';

// R20: the button counts the wait of the API down, one second at a time.
export const URGENT_ALERT_COUNTDOWN_TICK_MS = 1000;

export const URGENT_ALERT_WAIT_SECONDS =
    URGENT_ALERT_MIN_INTERVAL_MS / URGENT_ALERT_COUNTDOWN_TICK_MS;
