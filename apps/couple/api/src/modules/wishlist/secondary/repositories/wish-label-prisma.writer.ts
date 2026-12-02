import type { PrismaService } from '@cocooning/couple-prisma/nest';
import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import type { WishLabelSnapshot } from '@cocooning/couple-server-business-logic/wishlist';
import { toWishLabelState } from '../mappers';
import { wishlistConflict } from './wishlist-conflicts';

type Transaction = PrismaService['current'];

const FIRST_VERSION = 1;

// Create or update is decided inside the transaction; the database owns the version (concurrency.md rules 4 to 6).
export async function writeWishLabel(
    tx: Transaction,
    snapshot: WishLabelSnapshot,
): Promise<void> {
    const stored = await tx.wishLabel.findFirst({
        where: { coupleId: snapshot.coupleId, id: snapshot.id },
        select: { version: true },
    });
    if (stored === null) {
        await tx.wishLabel.create({
            data: {
                id: snapshot.id,
                coupleId: snapshot.coupleId,
                ownerId: snapshot.ownerId,

                createdAt: new Date(snapshot.metadata.createdAt),
                version: FIRST_VERSION,
                ...toWishLabelState(snapshot),
            },
        });
        return;
    }
    const { count } = await tx.wishLabel.updateMany({
        where: {
            coupleId: snapshot.coupleId,
            id: snapshot.id,
            version: snapshot.version,
        },
        data: { ...toWishLabelState(snapshot), version: { increment: 1 } },
    });
    if (count === 0)
        throw wishlistConflict(
            WishlistExceptionCodeEnum.WISH_LABEL_VERSION_CONFLICT,
        );
}
