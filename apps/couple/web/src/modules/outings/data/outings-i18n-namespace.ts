import { AuthenticationExceptionCodeEnum } from '@cocooning/couple-contract/authentication';
import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import type { Namespace } from '@/i18n/resources';

// The Dates tab, the page of a date and their sheets (decisions 0068, 0070).
export const OUTINGS_NAMESPACE = 'outings/dates' satisfies Namespace;

// Decision 0037: the contract codes the Dates screens can receive, each with its apiErrors key.
export const OUTINGS_SCREEN_ERROR_CODES = [
    ...Object.values(OutingsExceptionCodeEnum),
    AuthenticationExceptionCodeEnum.AUTHENTICATION_SESSION_MISSING,
    AuthenticationExceptionCodeEnum.AUTHENTICATION_SESSION_INVALID,
] as const;
