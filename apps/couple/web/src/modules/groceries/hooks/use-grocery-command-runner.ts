import type { GroceryRefusal } from '@cocooning/couple-client-business-logic/groceries';
import type { Result } from '@cocooning/shared-kernel/utils';
import { useCallback, useState } from 'react';
import type { GroceryCommand } from '../view-models/grocery-command.view-model';

// One catalog command at a time: `pending` says which, so that its button shows a spinner and the others wait.
export function useGroceryCommandRunner() {
    const [pending, setPending] = useState<GroceryCommand | null>(null);
    const run = useCallback(
        async <T>(
            command: GroceryCommand,
            work: () => Promise<Result<T, GroceryRefusal>>,
        ): Promise<Result<T, GroceryRefusal>> => {
            setPending(command);
            try {
                return await work();
            } finally {
                setPending(null);
            }
        },
        [],
    );
    return { pending, isBusy: pending !== null, run };
}
