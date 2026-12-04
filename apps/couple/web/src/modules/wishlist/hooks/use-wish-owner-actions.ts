import type { useWishCommands } from './use-wish-commands';
import { useDeletionQuestion } from './use-deletion-question';

type Commands = ReturnType<typeof useWishCommands>;

// R5, R9, R11, R12: the author's commands on one wish; deleting asks once more.
export function useWishOwnerActions(wishId: string, commands: Commands) {
    const deletion = useDeletionQuestion();
    return {
        isDeletionAsked: deletion.isAsked,
        setAside: () => commands.setAside(wishId),
        restore: () => commands.restore(wishId),
        askDeletion: deletion.ask,
        keep: deletion.keep,
        confirmDeletion: () => commands.deleteWish(wishId),
    };
}
