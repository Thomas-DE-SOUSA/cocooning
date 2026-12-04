import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { GiftIdeaCommandGateway } from '../gateways/ports/gift-idea-command.gateway';
import {
    type GiftIdeaCommand,
    GiftIdeaCommandEnum,
} from '../view-models/gift-idea-command.view-model';
import { useCommandRunner } from './use-command-runner';

type Options = {
    readonly gateway: GiftIdeaCommandGateway;
    readonly onDone: (command: GiftIdeaCommand) => void;
    readonly onFailed: (command: GiftIdeaCommand, error: ApiError) => void;
};

// R15, R16: the commands on one of my ideas, one at a time.
export function useGiftIdeaCommands({ gateway, onDone, onFailed }: Options) {
    const { run, pending, pendingId, isBusy } =
        useCommandRunner<GiftIdeaCommand>({ onDone, onFailed });
    return {
        plan: (giftIdeaId: string) =>
            run(GiftIdeaCommandEnum.PLAN, giftIdeaId, () =>
                gateway.plan(giftIdeaId),
            ),
        unplan: (giftIdeaId: string) =>
            run(GiftIdeaCommandEnum.UNPLAN, giftIdeaId, () =>
                gateway.unplan(giftIdeaId),
            ),
        markPurchased: (giftIdeaId: string, purchased: boolean) =>
            run(
                purchased
                    ? GiftIdeaCommandEnum.MARK_PURCHASED
                    : GiftIdeaCommandEnum.UNMARK_PURCHASED,
                giftIdeaId,
                () => gateway.markPurchased(giftIdeaId, purchased),
            ),
        deleteGiftIdea: (giftIdeaId: string) =>
            run(GiftIdeaCommandEnum.DELETE, giftIdeaId, () =>
                gateway.delete(giftIdeaId),
            ),
        pending,
        pendingGiftIdeaId: pendingId,
        isBusy,
    };
}
