import type { PrismaService } from '@cocooning/couple-prisma/nest';
import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import type { WishClaimSnapshot } from '@cocooning/couple-server-business-logic/wishlist';
import { toWishClaimState } from '../mappers';
import { wishlistConflict } from './wishlist-conflicts';

type Transaction = PrismaService['current'];

const FIRST_VERSION = 1;

// Create or update is decided inside the transaction; the database owns the version (concurrency.md rules 4 to 6).
export async function writeWishClaim(
    tx: Transaction,
    snapshot: WishClaimSnapshot,
): Promise<void> {
    const stored = await tx.wishClaim.findFirst({
        where: { coupleId: snapshot.coupleId, id: snapshot.id },
        select: { version: true },
    });
    if (stored === null) {
        await tx.wishClaim.create({
            data: {
                id: snapshot.id,
                coupleId: snapshot.coupleId,
                ownerId: snapshot.ownerId,
                wishId: snapshot.wishId,
                createdAt: new Date(snapshot.metadata.createdAt),
                version: FIRST_VERSION,
                ...toWishClaimState(snapshot),
            },
        });
        return;
    }
    const { count } = await tx.wishClaim.updateMany({
        where: {
            coupleId: snapshot.coupleId,
            id: snapshot.id,
            version: snapshot.version,
        },
        data: { ...toWishClaimState(snapshot), version: { increment: 1 } },
    });
    if (count === 0)
        throw wishlistConflict(
            WishlistExceptionCodeEnum.WISH_CLAIM_VERSION_CONFLICT,
        );
}
