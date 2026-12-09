import { AuthenticationExceptionCodeEnum } from '@cocooning/couple-contract/authentication';
import { GroceriesExceptionCodeEnum } from '@cocooning/couple-contract/groceries';
import type { Namespace } from '@/i18n/resources';

// The groceries of the Lists tab: the two cards, a list, its sheets and the aisles page (decisions 0077, 0079).
export const GROCERIES_NAMESPACE = 'groceries/lists' satisfies Namespace;

// Decision 0037: the contract codes the grocery screens can receive, each with its apiErrors key.
export const GROCERIES_SCREEN_ERROR_CODES = [
    ...Object.values(GroceriesExceptionCodeEnum),
    AuthenticationExceptionCodeEnum.AUTHENTICATION_SESSION_MISSING,
    AuthenticationExceptionCodeEnum.AUTHENTICATION_SESSION_INVALID,
] as const;
