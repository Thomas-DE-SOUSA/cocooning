import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import type { TestResponse } from '../shared/app/test-client';
import { type GiftIdeaBody, WATCH, giftIdeaOf } from './gift-idea-test-data';
import { GiftIdeaPhotoRequests } from './gift-idea-photo-requests';

const withIdea = (route: string, giftIdeaId: string): string =>
    route.replace(':giftIdeaId', giftIdeaId);

// One method per gift idea route (decision 0067), sent as a partner signed in at the clock of the test app.
export abstract class GiftIdeaRequests extends GiftIdeaPhotoRequests {
    listIdeas(userId: string): Promise<TestResponse> {
        return this.as(userId).get(ApiRouterEnum.GIFT_IDEA_LIST);
    }

    createIdea(
        userId: string,
        body: GiftIdeaBody = WATCH,
    ): Promise<TestResponse> {
        return this.as(userId).post(ApiRouterEnum.GIFT_IDEA_CREATE, body);
    }

    async createdIdeaId(
        userId: string,
        body: GiftIdeaBody = WATCH,
    ): Promise<string> {
        return giftIdeaOf(await this.createIdea(userId, body)).giftIdeaId;
    }

    getIdea(userId: string, giftIdeaId: string): Promise<TestResponse> {
        return this.as(userId).get(
            withIdea(ApiRouterEnum.GIFT_IDEA_GET, giftIdeaId),
        );
    }

    editIdea(
        userId: string,
        giftIdeaId: string,
        body: GiftIdeaBody,
    ): Promise<TestResponse> {
        return this.as(userId).patch(
            withIdea(ApiRouterEnum.GIFT_IDEA_EDIT, giftIdeaId),
            body,
        );
    }

    deleteIdea(userId: string, giftIdeaId: string): Promise<TestResponse> {
        return this.as(userId).delete(
            withIdea(ApiRouterEnum.GIFT_IDEA_DELETE, giftIdeaId),
        );
    }

    planIdea(userId: string, giftIdeaId: string): Promise<TestResponse> {
        return this.as(userId).post(
            withIdea(ApiRouterEnum.GIFT_IDEA_PLAN, giftIdeaId),
        );
    }

    unplanIdea(userId: string, giftIdeaId: string): Promise<TestResponse> {
        return this.as(userId).delete(
            withIdea(ApiRouterEnum.GIFT_IDEA_UNPLAN, giftIdeaId),
        );
    }

    markIdeaPurchased(
        userId: string,
        giftIdeaId: string,
        purchased: boolean,
    ): Promise<TestResponse> {
        return this.as(userId).patch(
            withIdea(ApiRouterEnum.GIFT_IDEA_PURCHASE_MARK, giftIdeaId),
            { purchased },
        );
    }
}
