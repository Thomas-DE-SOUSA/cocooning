import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import type { TestResponse } from '../shared/app/test-client';
import { WishLabelRequests } from './wish-label-requests';
import { SNEAKERS, type WishBody, wishOf } from './wishlist-test-data';

const withWish = (route: string, wishId: string): string =>
    route.replace(':wishId', wishId);

// One method per wish and claim route, sent as a partner signed in at the clock of the test app.
export abstract class WishlistRequests extends WishLabelRequests {
    listMine(userId: string): Promise<TestResponse> {
        return this.as(userId).get(ApiRouterEnum.WISH_LIST_MINE);
    }

    listPartner(userId: string): Promise<TestResponse> {
        return this.as(userId).get(ApiRouterEnum.WISH_LIST_PARTNER);
    }

    listClaims(userId: string): Promise<TestResponse> {
        return this.as(userId).get(ApiRouterEnum.WISH_CLAIM_LIST);
    }

    create(userId: string, body: WishBody = SNEAKERS): Promise<TestResponse> {
        return this.as(userId).post(ApiRouterEnum.WISH_CREATE, body);
    }

    async createdId(
        userId: string,
        body: WishBody = SNEAKERS,
    ): Promise<string> {
        return wishOf(await this.create(userId, body)).wishId;
    }

    get(userId: string, wishId: string): Promise<TestResponse> {
        return this.as(userId).get(withWish(ApiRouterEnum.WISH_GET, wishId));
    }

    edit(
        userId: string,
        wishId: string,
        body: WishBody,
    ): Promise<TestResponse> {
        return this.as(userId).patch(
            withWish(ApiRouterEnum.WISH_EDIT, wishId),
            body,
        );
    }

    setAside(userId: string, wishId: string): Promise<TestResponse> {
        return this.as(userId).post(
            withWish(ApiRouterEnum.WISH_SET_ASIDE, wishId),
        );
    }

    restore(userId: string, wishId: string): Promise<TestResponse> {
        return this.as(userId).post(
            withWish(ApiRouterEnum.WISH_RESTORE, wishId),
        );
    }

    delete(userId: string, wishId: string): Promise<TestResponse> {
        return this.as(userId).delete(
            withWish(ApiRouterEnum.WISH_DELETE, wishId),
        );
    }

    claim(userId: string, wishId: string): Promise<TestResponse> {
        return this.as(userId).post(withWish(ApiRouterEnum.WISH_CLAIM, wishId));
    }

    unclaim(userId: string, wishId: string): Promise<TestResponse> {
        return this.as(userId).delete(
            withWish(ApiRouterEnum.WISH_UNCLAIM, wishId),
        );
    }

    markPurchased(
        userId: string,
        wishId: string,
        purchased: boolean,
    ): Promise<TestResponse> {
        return this.as(userId).patch(
            withWish(ApiRouterEnum.WISH_CLAIM_PURCHASE_MARK, wishId),
            { purchased },
        );
    }
}
