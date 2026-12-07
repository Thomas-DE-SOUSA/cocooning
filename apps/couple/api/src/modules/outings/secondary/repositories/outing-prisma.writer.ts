import type { PrismaService } from '@cocooning/couple-prisma/nest';
import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import type { OutingSnapshot } from '@cocooning/couple-server-business-logic/outings';
import { toOutingMemoryRows, toOutingState } from '../mappers';
import { outingsConflict } from './outings-conflicts';

type Transaction = PrismaService['current'];

const FIRST_VERSION = 1;

// Create or update is decided inside the transaction; the database owns the version (concurrency.md rules 4 to 6).
async function writeOutingRow(
    tx: Transaction,
    snapshot: OutingSnapshot,
): Promise<void> {
    const stored = await tx.outing.findFirst({
        where: { coupleId: snapshot.coupleId, id: snapshot.id },
        select: { version: true },
    });
    if (stored === null) {
        await tx.outing.create({
            data: {
                id: snapshot.id,
                coupleId: snapshot.coupleId,
                ownerId: snapshot.ownerId,
                createdAt: new Date(snapshot.metadata.createdAt),
                version: FIRST_VERSION,
                ...toOutingState(snapshot),
            },
        });
        return;
    }
    const { count } = await tx.outing.updateMany({
        where: {
            coupleId: snapshot.coupleId,
            id: snapshot.id,
            version: snapshot.version,
        },
        data: { ...toOutingState(snapshot), version: { increment: 1 } },
    });
    if (count === 0)
        throw outingsConflict(OutingsExceptionCodeEnum.OUTING_VERSION_CONFLICT);
}

// The date, then its memories rewritten whole (adapters.md rule 13).
export async function writeOuting(
    tx: Transaction,
    snapshot: OutingSnapshot,
): Promise<void> {
    await writeOutingRow(tx, snapshot);
    await tx.outingMemory.deleteMany({
        where: { coupleId: snapshot.coupleId, outingId: snapshot.id },
    });
    await tx.outingMemory.createMany({ data: toOutingMemoryRows(snapshot) });
}
