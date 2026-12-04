import type { PrismaService } from '@cocooning/couple-prisma/nest';
import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import type { GiftIdeaSnapshot } from '@cocooning/couple-server-business-logic/wishlist';
import { toGiftIdeaState } from '../mappers';
import { wishlistConflict } from './wishlist-conflicts';

type Transaction = PrismaService['current'];

const FIRST_VERSION = 1;

// Create or update is decided inside the transaction; the database owns the version (concurrency.md rules 4 to 6).
// The author is in every filter: a save never reaches another partner's idea (R13).
export async function writeGiftIdea(
    tx: Transaction,
    snapshot: GiftIdeaSnapshot,
): Promise<void> {
    const key = {
        coupleId: snapshot.coupleId,
        ownerId: snapshot.ownerId,
        id: snapshot.id,
    };
    const stored = await tx.giftIdea.findFirst({
        where: key,
        select: { version: true },
    });
    if (stored === null) {
        await tx.giftIdea.create({
            data: {
                ...key,
                createdAt: new Date(snapshot.metadata.createdAt),
                version: FIRST_VERSION,
                ...toGiftIdeaState(snapshot),
            },
        });
        return;
    }
    const { count } = await tx.giftIdea.updateMany({
        where: { ...key, version: snapshot.version },
        data: { ...toGiftIdeaState(snapshot), version: { increment: 1 } },
    });
    if (count === 0)
        throw wishlistConflict(
            WishlistExceptionCodeEnum.GIFT_IDEA_VERSION_CONFLICT,
        );
}
