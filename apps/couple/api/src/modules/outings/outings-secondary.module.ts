import { Module } from '@nestjs/common';
import {
    OutingLabelRepository,
    OutingRepository,
    PairedCoupleProvider,
} from '@cocooning/couple-server-business-logic/outings';
import { PairedCouplePrismaProvider } from './secondary/providers';
import {
    OutingLabelPrismaRepository,
    OutingPrismaRepository,
} from './secondary/repositories';

const providers = [
    { provide: OutingRepository, useClass: OutingPrismaRepository },
    { provide: OutingLabelRepository, useClass: OutingLabelPrismaRepository },
    { provide: PairedCoupleProvider, useClass: PairedCouplePrismaProvider },
];

@Module({
    providers,
    exports: providers.map(({ provide }) => provide),
})
export class OutingsSecondaryModule {}
