import { Module } from '@nestjs/common';
import {
    CreateOutingUseCase,
    EditOutingMemoryUseCase,
    EditOutingUseCase,
    GetOutingUseCase,
    ListOutingMemoriesUseCase,
    ListPlannedOutingsUseCase,
    MakeOutingPrivateUseCase,
    MarkOutingDoneUseCase,
    OutingsCoupleGuardService,
    PairedCoupleProvider,
    RevisitOutingUseCase,
    ShareOutingUseCase,
} from '@cocooning/couple-server-business-logic/outings';
import { OutingsSecondaryModule } from './outings-secondary.module';
import { LABEL_USE_CASES } from './outings-label-use-cases';
import { outingPositionLookupProvider } from './outings-location-use-cases';
import { PHOTO_USE_CASES } from './outings-photo-use-cases';
import { PLACE_USE_CASES } from './outings-place-use-cases';
import { outingsUseCase } from './outings-use-case.factory';

const outingChange = <T>(
    token: new (...args: ConstructorParameters<typeof ShareOutingUseCase>) => T,
) =>
    outingsUseCase(
        token,
        (d) => new token(d.repository, d.preconditions, d.clock, d.publishing),
    );

const useCases = [
    outingsUseCase(
        ListPlannedOutingsUseCase,
        (d) => new ListPlannedOutingsUseCase(d.repository),
    ),
    outingsUseCase(
        ListOutingMemoriesUseCase,
        (d) => new ListOutingMemoriesUseCase(d.repository),
    ),
    outingsUseCase(
        GetOutingUseCase,
        (d) => new GetOutingUseCase(d.preconditions),
    ),
    outingsUseCase(
        CreateOutingUseCase,
        (d) =>
            new CreateOutingUseCase(
                d.repository,
                d.labelPreconditions,
                d.positionLookup,
                d.clock,
                d.publishing,
            ),
    ),
    outingsUseCase(
        EditOutingUseCase,
        (d) =>
            new EditOutingUseCase(
                d.repository,
                d.preconditions,
                d.labelPreconditions,
                d.positionLookup,
                d.clock,
                d.publishing,
            ),
    ),
    outingChange(ShareOutingUseCase),
    outingChange(MakeOutingPrivateUseCase),
    outingChange(MarkOutingDoneUseCase),
    outingChange(RevisitOutingUseCase),
    outingChange(EditOutingMemoryUseCase),
    ...LABEL_USE_CASES,
    ...PHOTO_USE_CASES,
    ...PLACE_USE_CASES,
];

// Decision 0006: the guard service reading pairing is a provider, injected where the couple of a request is needed.
const outingsCoupleGuardService = {
    provide: OutingsCoupleGuardService,
    inject: [PairedCoupleProvider],
    useFactory: (provider: PairedCoupleProvider) =>
        new OutingsCoupleGuardService(provider),
};

@Module({
    imports: [OutingsSecondaryModule],
    providers: [
        ...useCases,
        outingsCoupleGuardService,
        outingPositionLookupProvider,
    ],
    exports: [
        OutingsSecondaryModule,
        ...useCases.map(({ provide }) => provide),
        OutingsCoupleGuardService,
    ],
})
export class OutingsServiceModule {}
