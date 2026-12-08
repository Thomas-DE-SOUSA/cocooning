import { Injectable } from '@nestjs/common';
import { PrismaService } from '@cocooning/couple-prisma/nest';
import {
    Outing,
    UnlocatedOutingRepository,
} from '@cocooning/couple-server-business-logic/outings';
import { Logger } from '@cocooning/shared-kernel/ports';
import { OUTING_INCLUDE, toOutingSnapshot } from '../mappers';

// Decision 0071: provided by the command locate-outings alone, never by a route. The one read of outings across
// couples (core.md rule 27); the soft-delete extension leaves the deleted dates out. A handful of rows for two.
@Injectable()
export class UnlocatedOutingPrismaRepository extends UnlocatedOutingRepository {
    constructor(
        private readonly prismaService: PrismaService,
        private readonly logger: Logger,
    ) {
        super();
        this.logger.setContext(UnlocatedOutingPrismaRepository.name);
    }

    override async findAll(): Promise<ReadonlyArray<Outing>> {
        try {
            const rows = await this.prismaService.current.outing.findMany({
                where: { address: { not: null }, latitude: null },
                include: OUTING_INCLUDE,
                orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
            });
            return rows.map((row) =>
                Outing.fromSnapshot(toOutingSnapshot(row)),
            );
        } catch (error) {
            this.logger.error('Failed to load unlocated outings', { error });
            throw error;
        }
    }
}
