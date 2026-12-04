import { Module } from '@nestjs/common';
import {
    GiftIdeaRepository,
    PairedCoupleProvider,
    WishClaimRepository,
    WishLabelRepository,
    WishRepository,
} from '@cocooning/couple-server-business-logic/wishlist';
import {
    fetchWishLinkReaderProvider,
    PairedCouplePrismaProvider,
} from './secondary/providers';
import {
    GiftIdeaPrismaRepository,
    WishClaimPrismaRepository,
    WishLabelPrismaRepository,
    WishPrismaRepository,
} from './secondary/repositories';

const adapters = [
    { provide: WishRepository, useClass: WishPrismaRepository },
    { provide: WishClaimRepository, useClass: WishClaimPrismaRepository },
    { provide: WishLabelRepository, useClass: WishLabelPrismaRepository },
    { provide: GiftIdeaRepository, useClass: GiftIdeaPrismaRepository },
    { provide: PairedCoupleProvider, useClass: PairedCouplePrismaProvider },
];

const providers = [...adapters, fetchWishLinkReaderProvider];

@Module({
    providers,
    exports: providers.map(({ provide }) => provide),
})
export class WishlistSecondaryModule {}
