'use client';

import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import { UnavailableNotice } from '@/shared/ui/unavailable-notice';
import { useUnavailableOutings } from '../../hooks/use-unavailable-outings';

type Props = {
    readonly error: ApiError;
    readonly onRetry: () => void;
};

export function OutingsUnavailableContainer({ error, onRetry }: Props) {
    const notice = useUnavailableOutings(error, onRetry);
    return (
        <UnavailableNotice
            title={notice.title}
            description={notice.description}
            retryLabel={notice.retryLabel}
            onRetry={notice.retry}
        />
    );
}
