import type { WishlistExceptionCode } from '@cocooning/couple-contract/wishlist';
import { BaseException } from '@cocooning/shared-kernel/exceptions';

export class WishlistException extends BaseException<WishlistExceptionCode> {}
