import { AuthenticationExceptionCodeEnum } from '@cocooning/couple-contract/authentication';
import type { Namespace } from '@/i18n/resources';

export const SIGN_IN_NAMESPACE = 'authentication/sign-in' satisfies Namespace;

// Decision 0037: the contract codes the sign-in screen can receive, each with its apiErrors key.
export const SIGN_IN_SCREEN_ERROR_CODES = [
    AuthenticationExceptionCodeEnum.AUTHENTICATION_CREDENTIALS_INVALID,
    AuthenticationExceptionCodeEnum.AUTHENTICATION_TOO_MANY_ATTEMPTS,
] as const;

export const SIGN_OUT_NAMESPACE = 'authentication/sign-out' satisfies Namespace;

// A refused session counts as closed (SignOutUseCase); two sign-outs written at the same instant conflict on the account version.
export const SIGN_OUT_SCREEN_ERROR_CODES = [
    AuthenticationExceptionCodeEnum.AUTHENTICATION_ACCOUNT_VERSION_CONFLICT,
] as const;

export const PASSWORD_NAMESPACE = 'authentication/password' satisfies Namespace;

// R8: a wrong current password (R3), the attempt limit (R7), a new password refused by R2 or equal to the current one.
export const PASSWORD_SCREEN_ERROR_CODES = [
    AuthenticationExceptionCodeEnum.AUTHENTICATION_CREDENTIALS_INVALID,
    AuthenticationExceptionCodeEnum.AUTHENTICATION_TOO_MANY_ATTEMPTS,
    AuthenticationExceptionCodeEnum.AUTHENTICATION_PASSWORD_TOO_WEAK,
    AuthenticationExceptionCodeEnum.AUTHENTICATION_PASSWORD_UNCHANGED,
    AuthenticationExceptionCodeEnum.AUTHENTICATION_SESSION_MISSING,
    AuthenticationExceptionCodeEnum.AUTHENTICATION_SESSION_INVALID,
    AuthenticationExceptionCodeEnum.AUTHENTICATION_ACCOUNT_VERSION_CONFLICT,
] as const;
