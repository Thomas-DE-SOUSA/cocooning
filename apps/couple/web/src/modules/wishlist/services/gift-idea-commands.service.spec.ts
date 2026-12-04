import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import { ok } from '@cocooning/shared-kernel/utils';
import {
    actOnGiftIdea,
    markGiftIdeaPurchased,
} from './gift-idea-commands.service';

const GIFT_IDEA_ID = '01936b2e-7c4a-7000-8000-0000000000c1';

const codeOf = (result: { success: boolean; error?: { code: string } }) =>
    result.success ? null : result.error?.code;

describe('Feature: the commands on my gift idea sent by the server actions (core-frontend.md rule 14)', () => {
    it('calls the use case with a valid idea id, and answers nothing more (R15, R16)', async () => {
        const called: string[] = [];

        const result = await actOnGiftIdea(GIFT_IDEA_ID, (giftIdeaId) => {
            called.push(giftIdeaId);
            return Promise.resolve(ok({ giftIdeaId }));
        });

        expect(result).toEqual(ok(null));
        expect(called).toEqual([GIFT_IDEA_ID]);
    });

    it('refuses an id that is no idea id without calling the use case', async () => {
        const called: string[] = [];

        const result = await actOnGiftIdea('../plan', (giftIdeaId) => {
            called.push(giftIdeaId);
            return Promise.resolve(ok(null));
        });

        expect(codeOf(result)).toBe(ApiErrorCodeEnum.VALIDATION_ERROR);
        expect(called).toEqual([]);
    });

    it('R15: ticks « Acheté » with a boolean only', async () => {
        const called: string[] = [];
        const mark = (giftIdeaId: string, purchased: boolean) => {
            called.push(`${giftIdeaId}:${purchased}`);
            return Promise.resolve(ok(null));
        };

        expect(await markGiftIdeaPurchased(GIFT_IDEA_ID, true, mark)).toEqual(
            ok(null),
        );
        expect(
            codeOf(await markGiftIdeaPurchased(GIFT_IDEA_ID, 'yes', mark)),
        ).toBe(ApiErrorCodeEnum.VALIDATION_ERROR);
        expect(called).toEqual([`${GIFT_IDEA_ID}:true`]);
    });
});
