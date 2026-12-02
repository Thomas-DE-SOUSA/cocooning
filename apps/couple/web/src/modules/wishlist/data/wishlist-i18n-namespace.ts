import { AuthenticationExceptionCodeEnum } from '@cocooning/couple-contract/authentication';
import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import type { Namespace } from '@/i18n/resources';

// The Envies section, the page of a wish and their sheets (decisions 0060, 0062).
export const WISHLIST_NAMESPACE = 'wishlist/wishes' satisfies Namespace;

// Decision 0037: the contract codes the wishlist screens can receive, each with its apiErrors key.
export const WISHLIST_SCREEN_ERROR_CODES = [
    ...Object.values(WishlistExceptionCodeEnum),
    AuthenticationExceptionCodeEnum.AUTHENTICATION_SESSION_MISSING,
    AuthenticationExceptionCodeEnum.AUTHENTICATION_SESSION_INVALID,
] as const;
