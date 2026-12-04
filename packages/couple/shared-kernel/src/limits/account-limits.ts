// Shared by the domain, the contract and the sign-in form (contracts.md rule 11, decision 0032).
export const EMAIL_ADDRESS_MAX_LENGTH = 254;
export const PASSWORD_MIN_LENGTH = 12;
export const PASSWORD_MAX_LENGTH = 128;

// R7: a sixth sign-in attempt with the same address within the window is refused (decision 0064).
export const SIGN_IN_ATTEMPT_LIMIT = 5;
export const SIGN_IN_ATTEMPT_WINDOW_MINUTES = 15;
