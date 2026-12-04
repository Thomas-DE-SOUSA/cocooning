import type { GiftIdeaCommand } from '../view-models/gift-idea-command.view-model';

// Keys of the wishlist namespace: the short confirmation of each command on an idea, and the title of its failure toast.
export const GIFT_IDEA_DONE_KEYS: Readonly<Record<GiftIdeaCommand, string>> = {
    PLAN: 'ideas.toast.planned',
    UNPLAN: 'ideas.toast.unplanned',
    MARK_PURCHASED: 'toast.purchased',
    UNMARK_PURCHASED: 'toast.unpurchased',
    DELETE: 'ideas.toast.deleted',
};

export const GIFT_IDEA_FAILURE_KEYS: Readonly<Record<GiftIdeaCommand, string>> =
    {
        PLAN: 'ideas.toast.planFailed',
        UNPLAN: 'ideas.toast.unplanFailed',
        MARK_PURCHASED: 'toast.purchaseFailed',
        UNMARK_PURCHASED: 'toast.purchaseFailed',
        DELETE: 'toast.deleteFailed',
    };
