import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import type { TestClient, TestResponse } from '../shared/app/test-client';
import { CLOTHES, type WishLabelBody, wishLabelOf } from './wishlist-test-data';

const withLabel = (route: string, wishLabelId: string): string =>
    route.replace(':wishLabelId', wishLabelId);

// One method per wish label route, sent as a partner signed in at the clock of the test app.
export abstract class WishLabelRequests {
    abstract as(userId: string): TestClient;

    listLabels(userId: string): Promise<TestResponse> {
        return this.as(userId).get(ApiRouterEnum.WISH_LABEL_LIST);
    }

    createLabel(
        userId: string,
        body: WishLabelBody = CLOTHES,
    ): Promise<TestResponse> {
        return this.as(userId).post(ApiRouterEnum.WISH_LABEL_CREATE, body);
    }

    async createdLabelId(
        userId: string,
        body: WishLabelBody = CLOTHES,
    ): Promise<string> {
        return wishLabelOf(await this.createLabel(userId, body)).wishLabelId;
    }

    editLabel(
        userId: string,
        wishLabelId: string,
        body: WishLabelBody,
    ): Promise<TestResponse> {
        return this.as(userId).patch(
            withLabel(ApiRouterEnum.WISH_LABEL_EDIT, wishLabelId),
            body,
        );
    }

    deleteLabel(userId: string, wishLabelId: string): Promise<TestResponse> {
        return this.as(userId).delete(
            withLabel(ApiRouterEnum.WISH_LABEL_DELETE, wishLabelId),
        );
    }
}
