'use client';

import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import { UnavailableNotice } from '@/shared/ui/unavailable-notice';
import { useUnavailableWishlist } from '../../hooks/use-unavailable-wishlist';

type Props = {
    readonly error: ApiError;
    readonly onRetry: () => void;
};

export function WishlistUnavailableContainer({ error, onRetry }: Props) {
    const notice = useUnavailableWishlist(error, onRetry);
    return (
        <UnavailableNotice
            title={notice.title}
            description={notice.description}
            retryLabel={notice.retryLabel}
            onRetry={notice.retry}
        />
    );
}
