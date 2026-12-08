// Decision 0071: what the place search made of the address of a date without a position.
export const OutingLocationOutcomeEnum = {
    LOCATED: 'LOCATED',
    NOT_FOUND: 'NOT_FOUND',
    FAILED: 'FAILED',
    NOT_NEEDED: 'NOT_NEEDED',
} as const;

export type OutingLocationOutcome =
    (typeof OutingLocationOutcomeEnum)[keyof typeof OutingLocationOutcomeEnum];
