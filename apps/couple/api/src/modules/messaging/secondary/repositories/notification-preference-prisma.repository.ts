import { Injectable } from '@nestjs/common';
import { PrismaService } from '@cocooning/couple-prisma/nest';
import {
    type NotificationPreference,
    NotificationPreferenceRepository,
} from '@cocooning/couple-server-business-logic/messaging';
import { NotificationCategoryEnum } from '@cocooning/couple-shared-kernel/enums';
import { Logger } from '@cocooning/shared-kernel/ports';
import { toNotificationPreference } from '../mappers';

type Preferences = PrismaService['current']['notificationPreference'];

// Only the categories of today are read: a row of a category since removed means nothing (R18).
const CATEGORIES = Object.values(NotificationCategoryEnum);

// R18: coupleId leads every where (core-backend.md rule 12); the primary key (couple_id, user_id, category) serves all.
@Injectable()
export class NotificationPreferencePrismaRepository extends NotificationPreferenceRepository {
    constructor(
        private readonly prismaService: PrismaService,
        private readonly logger: Logger,
    ) {
        super();
        this.logger.setContext(NotificationPreferencePrismaRepository.name);
    }

    override findOfPartner(
        coupleId: string,
        partnerId: string,
    ): Promise<ReadonlyArray<NotificationPreference>> {
        return this.run(async (preferences) => {
            const rows = await preferences.findMany({
                where: {
                    coupleId,
                    userId: partnerId,
                    category: { in: CATEGORIES },
                },
                orderBy: { category: 'asc' },
            });
            return rows.map(toNotificationPreference);
        });
    }

    // One INSERT ... ON CONFLICT DO UPDATE: the same setting sent twice, even at once, leaves one row.
    override async save(
        { coupleId, partnerId, category, enabled }: NotificationPreference,
        now: Date,
    ): Promise<void> {
        await this.run((preferences) =>
            preferences.upsert({
                where: {
                    coupleId_userId_category: {
                        coupleId,
                        userId: partnerId,
                        category,
                    },
                },
                create: {
                    coupleId,
                    userId: partnerId,
                    category,
                    enabled,
                    createdAt: now,
                    updatedAt: now,
                },
                update: { enabled, updatedAt: now },
            }),
        );
    }

    override findSwitchedOffOfCouples(
        coupleIds: ReadonlyArray<string>,
    ): Promise<ReadonlyArray<NotificationPreference>> {
        return this.run(async (preferences) => {
            const rows = await preferences.findMany({
                where: {
                    coupleId: { in: [...coupleIds] },
                    enabled: false,
                    category: { in: CATEGORIES },
                },
            });
            return rows.map(toNotificationPreference);
        });
    }

    private async run<T>(
        work: (preferences: Preferences) => Promise<T>,
    ): Promise<T> {
        try {
            return await work(
                this.prismaService.current.notificationPreference,
            );
        } catch (error) {
            this.logger.error('Failed to use notification preferences', {
                error,
            });
            throw error;
        }
    }
}
