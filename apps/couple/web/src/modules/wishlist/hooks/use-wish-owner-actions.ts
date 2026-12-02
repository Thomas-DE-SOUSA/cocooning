import { useState } from 'react';
import type { useWishCommands } from './use-wish-commands';

type Commands = ReturnType<typeof useWishCommands>;

// R5, R9, R11, R12: the author's commands on one wish; deleting asks once more.
export function useWishOwnerActions(wishId: string, commands: Commands) {
    const [isDeletionAsked, setIsDeletionAsked] = useState(false);
    return {
        isDeletionAsked,
        setAside: () => commands.setAside(wishId),
        restore: () => commands.restore(wishId),
        askDeletion: () => setIsDeletionAsked(true),
        keep: () => setIsDeletionAsked(false),
        confirmDeletion: () => commands.deleteWish(wishId),
    };
}
