import type { WishCommand } from '../view-models/wish-command.view-model';

// Keys of the wishlist namespace: the short confirmation of each command, and the title of its failure toast.
export const WISH_DONE_KEYS: Readonly<Record<WishCommand, string>> = {
    CLAIM: 'toast.claimed',
    UNCLAIM: 'toast.unclaimed',
    MARK_PURCHASED: 'toast.purchased',
    UNMARK_PURCHASED: 'toast.unpurchased',
    SET_ASIDE: 'toast.setAside',
    RESTORE: 'toast.restored',
    DELETE: 'toast.deleted',
};

export const WISH_FAILURE_KEYS: Readonly<Record<WishCommand, string>> = {
    CLAIM: 'toast.claimFailed',
    UNCLAIM: 'toast.unclaimFailed',
    MARK_PURCHASED: 'toast.purchaseFailed',
    UNMARK_PURCHASED: 'toast.purchaseFailed',
    SET_ASIDE: 'toast.setAsideFailed',
    RESTORE: 'toast.restoreFailed',
    DELETE: 'toast.deleteFailed',
};
