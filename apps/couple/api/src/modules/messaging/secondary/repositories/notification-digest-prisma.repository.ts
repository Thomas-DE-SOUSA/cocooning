import { Injectable } from '@nestjs/common';
import { PrismaService } from '@cocooning/couple-prisma/nest';
import {
    type NotificationDigest,
    NotificationDigestRepository,
} from '@cocooning/couple-server-business-logic/messaging';
import { Logger } from '@cocooning/shared-kernel/ports';
import { toNotificationDigest } from '../mappers';
import {
    claimQuietDigests,
    selectDigestsOfKeys,
    upsertDigests,
} from './notification-digest-prisma.query';

type Transaction = PrismaService['current'];

// R16: raw SQL for the row locks and the one-statement upsert; logged by count only, a title is the couple's content.
@Injectable()
export class NotificationDigestPrismaRepository extends NotificationDigestRepository {
    constructor(
        private readonly prismaService: PrismaService,
        private readonly logger: Logger,
    ) {
        super();
        this.logger.setContext(NotificationDigestPrismaRepository.name);
    }

    override findOfKeys(
        coupleIds: ReadonlyArray<string>,
        keys: ReadonlyArray<string>,
    ): Promise<ReadonlyArray<NotificationDigest>> {
        return this.run('read', async (tx) =>
            (await selectDigestsOfKeys(tx, coupleIds, keys)).map(
                toNotificationDigest,
            ),
        );
    }

    override claimQuiet(
        quietSince: Date,
    ): Promise<ReadonlyArray<NotificationDigest>> {
        return this.run('claim', async (tx) =>
            (await claimQuietDigests(tx, quietSince)).map(toNotificationDigest),
        );
    }

    override async saveAll(
        digests: ReadonlyArray<NotificationDigest>,
    ): Promise<void> {
        if (digests.length === 0) return;
        await this.run('save', (tx) => upsertDigests(tx, digests));
    }

    private async run<T>(
        operation: string,
        work: (tx: Transaction) => Promise<T>,
    ): Promise<T> {
        try {
            return await work(this.prismaService.current);
        } catch (error) {
            this.logger.error('Failed to use notification digests', {
                operation,
                error,
            });
            throw error;
        }
    }
}
