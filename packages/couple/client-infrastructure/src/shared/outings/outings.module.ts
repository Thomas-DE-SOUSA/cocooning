import {
    CreateOutingLabelUseCase,
    CreateOutingUseCase,
    CreateStarterOutingLabelsUseCase,
    DeleteOutingLabelUseCase,
    DeleteOutingUseCase,
    EditOutingLabelUseCase,
    EditOutingMemoryUseCase,
    EditOutingUseCase,
    GetOutingUseCase,
    ListOutingLabelsUseCase,
    ListOutingMemoriesUseCase,
    ListPlannedOutingsUseCase,
    MakeOutingPrivateUseCase,
    MarkOutingDoneUseCase,
    RevisitOutingUseCase,
    ShareOutingUseCase,
} from '@cocooning/couple-client-business-logic/outings';
import { createCoupleHttpConfig } from '../couple-http-config';
import type { SessionTokenProvider } from '../session/session-headers';
import { resolveOutingLabelsEndpoints } from './endpoints/outing-labels.endpoints';
import { resolveOutingsEndpoints } from './endpoints/outings.endpoints';
import { ApiOutingLabelsGateway } from './gateways/api-outing-labels.gateway';
import { ApiOutingsGateway } from './gateways/api-outings.gateway';
import {
    buildOutingPhotoUseCases,
    type OutingPhotoUseCases,
} from './outing-photo-use-cases';

export type OutingsModule = ReturnType<typeof buildUseCases> &
    OutingPhotoUseCases;

type Gateways = {
    readonly outings: ApiOutingsGateway;
    readonly labels: ApiOutingLabelsGateway;
};

const buildUseCases = ({ outings, labels }: Gateways) => ({
    listPlannedOutings: new ListPlannedOutingsUseCase(outings),
    listOutingMemories: new ListOutingMemoriesUseCase(outings),
    getOuting: new GetOutingUseCase(outings),
    createOuting: new CreateOutingUseCase(outings),
    editOuting: new EditOutingUseCase(outings),
    deleteOuting: new DeleteOutingUseCase(outings),
    shareOuting: new ShareOutingUseCase(outings),
    makeOutingPrivate: new MakeOutingPrivateUseCase(outings),
    markOutingDone: new MarkOutingDoneUseCase(outings),
    revisitOuting: new RevisitOutingUseCase(outings),
    editOutingMemory: new EditOutingMemoryUseCase(outings),
    listOutingLabels: new ListOutingLabelsUseCase(labels),
    createStarterOutingLabels: new CreateStarterOutingLabelsUseCase(labels),
    createOutingLabel: new CreateOutingLabelUseCase(labels),
    editOutingLabel: new EditOutingLabelUseCase(labels),
    deleteOutingLabel: new DeleteOutingLabelUseCase(labels),
});

// The gateways stay inside; getSessionToken is only called when a use case runs (decision 0036).
export function createOutingsModule(
    apiBaseUrl: string,
    timeoutMs: number,
    getSessionToken: SessionTokenProvider,
): OutingsModule {
    const httpConfig = createCoupleHttpConfig(timeoutMs);
    const outingUseCases = buildUseCases({
        outings: new ApiOutingsGateway(
            resolveOutingsEndpoints(apiBaseUrl),
            httpConfig,
            getSessionToken,
        ),
        labels: new ApiOutingLabelsGateway(
            resolveOutingLabelsEndpoints(apiBaseUrl),
            httpConfig,
            getSessionToken,
        ),
    });
    return {
        ...outingUseCases,
        ...buildOutingPhotoUseCases(apiBaseUrl, httpConfig, getSessionToken),
    };
}
