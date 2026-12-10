import { AuthenticationExceptionCodeEnum } from '@cocooning/couple-contract/authentication';
import { MessagingExceptionCodeEnum } from '@cocooning/couple-contract/messaging';
import type { Namespace } from '@/i18n/resources';

// R18: the card « Me prévenir quand ton âme sœur… » of the "Nous" page.
export const NOTIFICATION_PREFERENCES_NAMESPACE =
    'messaging/preferences' satisfies Namespace;

// Decision 0037: the contract codes the card can receive, each with its apiErrors key.
export const NOTIFICATION_PREFERENCES_ERROR_CODES = [
    MessagingExceptionCodeEnum.MESSAGING_COUPLE_NOT_PAIRED,
    AuthenticationExceptionCodeEnum.AUTHENTICATION_SESSION_MISSING,
    AuthenticationExceptionCodeEnum.AUTHENTICATION_SESSION_INVALID,
] as const;
