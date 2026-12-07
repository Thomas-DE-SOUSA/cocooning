import { resolveRoute } from '@cocooning/client-infrastructure/shared/http';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';

export type OutingLabelsEndpoints = {
    readonly outingLabels: string;
    readonly starter: string;
    readonly outingLabel: (outingLabelId: string) => string;
};

export function resolveOutingLabelsEndpoints(
    apiBaseUrl: string,
): OutingLabelsEndpoints {
    return {
        outingLabels: resolveRoute(apiBaseUrl, ApiRouterEnum.OUTING_LABEL_LIST),
        starter: resolveRoute(
            apiBaseUrl,
            ApiRouterEnum.OUTING_LABEL_STARTER_CREATE,
        ),
        outingLabel: (outingLabelId) =>
            resolveRoute(apiBaseUrl, ApiRouterEnum.OUTING_LABEL_EDIT, {
                outingLabelId,
            }),
    };
}
