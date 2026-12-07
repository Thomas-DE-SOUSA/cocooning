import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import type { TestClient, TestResponse } from '../shared/app/test-client';
import {
    CONCERT,
    type OutingLabelBody,
    outingLabelOf,
} from './outings-test-data';

const withLabel = (route: string, outingLabelId: string): string =>
    route.replace(':outingLabelId', outingLabelId);

// One method per date label route, sent as a partner signed in at the clock of the test app.
export abstract class OutingLabelRequests {
    abstract as(userId: string): TestClient;

    listLabels(userId: string): Promise<TestResponse> {
        return this.as(userId).get(ApiRouterEnum.OUTING_LABEL_LIST);
    }

    createStarterLabels(userId: string): Promise<TestResponse> {
        return this.as(userId).post(ApiRouterEnum.OUTING_LABEL_STARTER_CREATE);
    }

    // The starter labels of the couple of the partner, by name.
    async starterLabelIds(userId: string): Promise<Record<string, string>> {
        const response = await this.createStarterLabels(userId);
        const { items } = response.body as {
            items: { name: string; outingLabelId: string }[];
        };
        return Object.fromEntries(
            items.map(({ name, outingLabelId }) => [name, outingLabelId]),
        );
    }

    createLabel(
        userId: string,
        body: OutingLabelBody = CONCERT,
    ): Promise<TestResponse> {
        return this.as(userId).post(ApiRouterEnum.OUTING_LABEL_CREATE, body);
    }

    async createdLabelId(
        userId: string,
        body: OutingLabelBody = CONCERT,
    ): Promise<string> {
        return outingLabelOf(await this.createLabel(userId, body))
            .outingLabelId;
    }

    editLabel(
        userId: string,
        outingLabelId: string,
        body: OutingLabelBody,
    ): Promise<TestResponse> {
        return this.as(userId).patch(
            withLabel(ApiRouterEnum.OUTING_LABEL_EDIT, outingLabelId),
            body,
        );
    }

    deleteLabel(userId: string, outingLabelId: string): Promise<TestResponse> {
        return this.as(userId).delete(
            withLabel(ApiRouterEnum.OUTING_LABEL_DELETE, outingLabelId),
        );
    }
}
