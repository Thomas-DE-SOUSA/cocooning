// What the page of a date sends besides its sheets (R12, R14).
export const OutingCommandEnum = {
    DELETE: 'DELETE',
    REVISIT: 'REVISIT',
} as const;

export type OutingCommand =
    (typeof OutingCommandEnum)[keyof typeof OutingCommandEnum];

export const OutingFailureFollowUpEnum = {
    SIGN_IN: 'SIGN_IN',
    REFRESH: 'REFRESH',
    NONE: 'NONE',
} as const;

export type OutingFailureFollowUp =
    (typeof OutingFailureFollowUpEnum)[keyof typeof OutingFailureFollowUpEnum];
