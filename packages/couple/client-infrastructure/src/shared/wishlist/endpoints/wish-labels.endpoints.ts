import { resolveRoute } from '@cocooning/client-infrastructure/shared/http';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';

export type WishLabelsEndpoints = {
    readonly wishLabels: string;
    readonly wishLabel: (wishLabelId: string) => string;
};

export function resolveWishLabelsEndpoints(
    apiBaseUrl: string,
): WishLabelsEndpoints {
    return {
        wishLabels: resolveRoute(apiBaseUrl, ApiRouterEnum.WISH_LABEL_LIST),
        wishLabel: (wishLabelId) =>
            resolveRoute(apiBaseUrl, ApiRouterEnum.WISH_LABEL_EDIT, {
                wishLabelId,
            }),
    };
}
