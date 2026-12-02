import type { PrismaService } from '@cocooning/couple-prisma/nest';
import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import type { WishSnapshot } from '@cocooning/couple-server-business-logic/wishlist';
import { toWishState } from '../mappers';
import { wishlistConflict } from './wishlist-conflicts';

type Transaction = PrismaService['current'];

const FIRST_VERSION = 1;

// Create or update is decided inside the transaction; the database owns the version (concurrency.md rules 4 to 6).
export async function writeWish(
    tx: Transaction,
    snapshot: WishSnapshot,
): Promise<void> {
    const stored = await tx.wish.findFirst({
        where: { coupleId: snapshot.coupleId, id: snapshot.id },
        select: { version: true },
    });
    if (stored === null) {
        await tx.wish.create({
            data: {
                id: snapshot.id,
                coupleId: snapshot.coupleId,
                ownerId: snapshot.ownerId,

                createdAt: new Date(snapshot.metadata.createdAt),
                version: FIRST_VERSION,
                ...toWishState(snapshot),
            },
        });
        return;
    }
    const { count } = await tx.wish.updateMany({
        where: {
            coupleId: snapshot.coupleId,
            id: snapshot.id,
            version: snapshot.version,
        },
        data: { ...toWishState(snapshot), version: { increment: 1 } },
    });
    if (count === 0)
        throw wishlistConflict(WishlistExceptionCodeEnum.WISH_VERSION_CONFLICT);
}
