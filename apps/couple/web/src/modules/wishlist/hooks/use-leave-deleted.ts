import { useRouter } from 'next/navigation';
import { useCallback } from 'react';

// R12, R16: a wish or an idea deleted from its page leaves for its list; any other command stays on the page.
export function useLeaveDeleted(backHref: string, deleteCommand: string) {
    const router = useRouter();
    return useCallback(
        (command: string) => {
            if (command === deleteCommand) router.replace(backHref);
        },
        [router, backHref, deleteCommand],
    );
}
