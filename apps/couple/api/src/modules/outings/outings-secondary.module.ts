import { Module } from '@nestjs/common';
import {
    OutingLabelRepository,
    OutingRepository,
    PairedCoupleProvider,
} from '@cocooning/couple-server-business-logic/outings';
import {
    fetchOutingLinkReaderProvider,
    PairedCouplePrismaProvider,
    photonPlaceSearchProvider,
} from './secondary/providers';
import {
    OutingLabelPrismaRepository,
    OutingPrismaRepository,
} from './secondary/repositories';

const adapters = [
    { provide: OutingRepository, useClass: OutingPrismaRepository },
    { provide: OutingLabelRepository, useClass: OutingLabelPrismaRepository },
    { provide: PairedCoupleProvider, useClass: PairedCouplePrismaProvider },
];

const providers = [
    ...adapters,
    photonPlaceSearchProvider,
    fetchOutingLinkReaderProvider,
];

@Module({
    providers,
    exports: providers.map(({ provide }) => provide),
})
export class OutingsSecondaryModule {}
