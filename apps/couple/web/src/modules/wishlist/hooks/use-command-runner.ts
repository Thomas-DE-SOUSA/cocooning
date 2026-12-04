import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { Result } from '@cocooning/shared-kernel/utils';
import { useCallback, useState, useTransition } from 'react';

type Options<C extends string> = {
    readonly onDone: (command: C) => void;
    readonly onFailed: (command: C, error: ApiError) => void;
};

type Running<C extends string> = {
    readonly command: C;
    readonly subjectId: string;
};

type Send = () => Promise<Result<null, ApiError>>;

// One command at a time on a wish or an idea: every button waits while isBusy, only the pending one spins (on its row
// in « À offrir »).
export function useCommandRunner<C extends string>({
    onDone,
    onFailed,
}: Options<C>) {
    const [isPending, startTransition] = useTransition();
    const [last, setLast] = useState<Running<C> | null>(null);
    const run = useCallback(
        (command: C, subjectId: string, send: Send) => {
            setLast({ command, subjectId });
            startTransition(async () => {
                const result = await send();
                if (result.success) {
                    onDone(command);
                    return;
                }
                onFailed(command, result.error);
            });
        },
        [onDone, onFailed],
    );
    const running = isPending ? last : null;
    return {
        run,
        pending: running?.command ?? null,
        pendingId: running?.subjectId ?? null,
        isBusy: isPending,
    };
}
