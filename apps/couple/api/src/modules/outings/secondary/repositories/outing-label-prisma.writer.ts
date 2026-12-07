import type { PrismaService } from '@cocooning/couple-prisma/nest';
import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import type {
    OutingLabel,
    OutingLabelSnapshot,
} from '@cocooning/couple-server-business-logic/outings';
import {
    toNewOutingLabelRow,
    toOutingEventRows,
    toOutingLabelState,
} from '../mappers';
import { outingsConflict } from './outings-conflicts';

type Transaction = PrismaService['current'];

// Create or update is decided inside the transaction; the database owns the version (concurrency.md rules 4 to 6).
export async function writeOutingLabel(
    tx: Transaction,
    snapshot: OutingLabelSnapshot,
): Promise<void> {
    const stored = await tx.outingLabel.findFirst({
        where: { coupleId: snapshot.coupleId, id: snapshot.id },
        select: { version: true },
    });
    if (stored === null) {
        await tx.outingLabel.create({ data: toNewOutingLabelRow(snapshot) });
        return;
    }
    const { count } = await tx.outingLabel.updateMany({
        where: {
            coupleId: snapshot.coupleId,
            id: snapshot.id,
            version: snapshot.version,
        },
        data: { ...toOutingLabelState(snapshot), version: { increment: 1 } },
    });
    if (count === 0)
        throw outingsConflict(
            OutingsExceptionCodeEnum.OUTING_LABEL_VERSION_CONFLICT,
        );
}

// New labels only (the starter set): one statement for the labels, one for their first events.
export async function writeNewOutingLabels(
    tx: Transaction,
    labels: ReadonlyArray<OutingLabel>,
): Promise<void> {
    await tx.outingLabel.createMany({
        data: labels.map((label) => toNewOutingLabelRow(label.toSnapshot())),
    });
    await tx.outingEvent.createMany({
        data: labels.flatMap((label) =>
            toOutingEventRows(label.getDomainEvents(), 0),
        ),
    });
}
