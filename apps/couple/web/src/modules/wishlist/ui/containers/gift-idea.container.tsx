'use client';

import {
    GIFT_IDEA_DONE_KEYS,
    GIFT_IDEA_FAILURE_KEYS,
} from '../../data/gift-idea-toast-keys';
import { giftIdeaCommandGateway } from '../../gateways';
import { useCommandFeedback } from '../../hooks/use-command-feedback';
import { useDeletionQuestion } from '../../hooks/use-deletion-question';
import { useGiftIdeaCommands } from '../../hooks/use-gift-idea-commands';
import { useLeaveDeleted } from '../../hooks/use-leave-deleted';
import { useSheetDrawer } from '../../hooks/use-sheet-drawer';
import { GiftIdeaCommandEnum } from '../../view-models/gift-idea-command.view-model';
import type { GiftIdeaDetail } from '../../view-models/gift-idea-page.view-model';
import { GiftIdeaActions } from '../components/gift-idea-actions';
import { GiftIdeaDetailView } from '../views/gift-idea-detail.view';
import { GiftIdeaDrawerContainer } from './gift-idea-drawer.container';

type Props = { readonly giftIdea: GiftIdeaDetail };

// R15, R16: I plan, unplan, edit or delete my idea; the page is read again after each, and a deleted idea leaves for « Mes
// idées ».
export function GiftIdeaContainer({ giftIdea }: Props) {
    const feedback = useCommandFeedback({
        doneKeys: GIFT_IDEA_DONE_KEYS,
        failureKeys: GIFT_IDEA_FAILURE_KEYS,
        onSettled: useLeaveDeleted(
            giftIdea.backHref,
            GiftIdeaCommandEnum.DELETE,
        ),
    });
    const commands = useGiftIdeaCommands({
        gateway: giftIdeaCommandGateway,
        ...feedback,
    });
    const deletion = useDeletionQuestion();
    const drawer = useSheetDrawer();
    const { giftIdeaId, title, planned } = giftIdea.card;
    return (
        <>
            <GiftIdeaDetailView
                giftIdea={giftIdea}
                actions={
                    <GiftIdeaActions
                        title={title}
                        planned={planned}
                        pending={commands.pending}
                        isBusy={commands.isBusy}
                        isDeletionAsked={deletion.isAsked}
                        onPlan={() => commands.plan(giftIdeaId)}
                        onUnplan={() => commands.unplan(giftIdeaId)}
                        onEdit={() => drawer.open(giftIdea.edition)}
                        onAskDeletion={deletion.ask}
                        onConfirmDeletion={() =>
                            commands.deleteGiftIdea(giftIdeaId)
                        }
                        onKeep={deletion.keep}
                    />
                }
            />
            <GiftIdeaDrawerContainer
                target={drawer.target}
                isOpen={drawer.isOpen}
                opening={drawer.opening}
                onClose={drawer.close}
            />
        </>
    );
}
