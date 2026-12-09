'use client';

import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import { UnavailableNotice } from '@/shared/ui/unavailable-notice';
import { useUnavailableGroceries } from '../../hooks/use-unavailable-groceries';

export function GroceriesUnavailableContainer({
    error,
}: {
    readonly error: ApiError;
}) {
    const notice = useUnavailableGroceries(error);
    return (
        <UnavailableNotice
            title={notice.title}
            description={notice.description}
            retryLabel={notice.retryLabel}
            onRetry={notice.retry}
        />
    );
}
