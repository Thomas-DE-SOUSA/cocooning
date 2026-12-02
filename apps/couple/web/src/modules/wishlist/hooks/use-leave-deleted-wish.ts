import { useRouter } from 'next/navigation';
import { useCallback } from 'react';
import {
    type WishCommand,
    WishCommandEnum,
} from '../view-models/wish-command.view-model';

// R12: a wish deleted from its page leaves for the list it was opened from; any other command stays on the page.
export function useLeaveDeletedWish(backHref: string) {
    const router = useRouter();
    return useCallback(
        (command: WishCommand) => {
            if (command === WishCommandEnum.DELETE) router.replace(backHref);
        },
        [router, backHref],
    );
}
