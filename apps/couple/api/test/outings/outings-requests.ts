import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import type { TestResponse } from '../shared/app/test-client';
import { OutingLabelRequests } from './outing-label-requests';
import { type OutingBody, outingOf } from './outings-test-data';

const withOuting = (route: string, outingId: string): string =>
    route.replace(':outingId', outingId);

export type MemoryBody = {
    readonly day: string | null;
    readonly note: string | null;
};

// One method per date route, sent as a partner signed in at the clock of the test app.
export abstract class OutingsRequests extends OutingLabelRequests {
    listPlanned(userId: string): Promise<TestResponse> {
        return this.as(userId).get(ApiRouterEnum.OUTING_LIST);
    }

    listMemories(userId: string): Promise<TestResponse> {
        return this.as(userId).get(ApiRouterEnum.OUTING_MEMORY_LIST);
    }

    create(
        userId: string,
        body: OutingBody,
        visibility = 'SHARED',
    ): Promise<TestResponse> {
        return this.as(userId).post(ApiRouterEnum.OUTING_CREATE, {
            ...body,
            visibility,
        });
    }

    async createdId(
        userId: string,
        body: OutingBody,
        visibility = 'SHARED',
    ): Promise<string> {
        return outingOf(await this.create(userId, body, visibility)).outingId;
    }

    get(userId: string, outingId: string): Promise<TestResponse> {
        return this.as(userId).get(
            withOuting(ApiRouterEnum.OUTING_GET, outingId),
        );
    }

    edit(
        userId: string,
        outingId: string,
        body: OutingBody,
    ): Promise<TestResponse> {
        return this.as(userId).patch(
            withOuting(ApiRouterEnum.OUTING_EDIT, outingId),
            body,
        );
    }

    delete(userId: string, outingId: string): Promise<TestResponse> {
        return this.as(userId).delete(
            withOuting(ApiRouterEnum.OUTING_DELETE, outingId),
        );
    }

    share(userId: string, outingId: string): Promise<TestResponse> {
        return this.as(userId).post(
            withOuting(ApiRouterEnum.OUTING_SHARE, outingId),
        );
    }

    makePrivate(userId: string, outingId: string): Promise<TestResponse> {
        return this.as(userId).post(
            withOuting(ApiRouterEnum.OUTING_MAKE_PRIVATE, outingId),
        );
    }

    markDone(
        userId: string,
        outingId: string,
        body: MemoryBody = { day: null, note: null },
        visibility = 'SHARED',
    ): Promise<TestResponse> {
        return this.as(userId).post(
            withOuting(ApiRouterEnum.OUTING_MARK_DONE, outingId),
            { ...body, visibility },
        );
    }

    revisit(userId: string, outingId: string): Promise<TestResponse> {
        return this.as(userId).post(
            withOuting(ApiRouterEnum.OUTING_REVISIT, outingId),
        );
    }

    searchPlaces(userId: string, query: string): Promise<TestResponse> {
        const search = new URLSearchParams({ query }).toString();
        return this.as(userId).get(
            `${ApiRouterEnum.OUTING_PLACE_SEARCH}?${search}`,
        );
    }

    editMemory(
        userId: string,
        outingId: string,
        outingMemoryId: string,
        body: MemoryBody,
    ): Promise<TestResponse> {
        return this.as(userId).patch(
            withOuting(ApiRouterEnum.OUTING_MEMORY_EDIT, outingId).replace(
                ':outingMemoryId',
                outingMemoryId,
            ),
            body,
        );
    }
}
