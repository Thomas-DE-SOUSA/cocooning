import { Injectable } from '@nestjs/common';
import { PrismaService } from '@cocooning/couple-prisma/nest';
import {
    type PairedCouple,
    PairedCoupleProvider,
} from '@cocooning/couple-server-business-logic/groceries';
import { CouplePairingStatusEnum } from '@cocooning/couple-shared-kernel/enums';
import { Logger } from '@cocooning/shared-kernel/ports';

// Decision 0041: a read-only look at the tables of pairing, served by the unique partner index; a cancelled couple is soft-deleted.
// Decision 0087: the same query gives the other partner, whose home « Chez mon âme sœur » is.
@Injectable()
export class PairedCouplePrismaProvider extends PairedCoupleProvider {
    constructor(
        private readonly prismaService: PrismaService,
        private readonly logger: Logger,
    ) {
        super();
        this.logger.setContext(PairedCouplePrismaProvider.name);
    }

    override async findPairedCoupleOf(
        userId: string,
    ): Promise<PairedCouple | null> {
        try {
            const couple = await this.prismaService.current.couple.findFirst({
                where: {
                    pairingStatus: CouplePairingStatusEnum.PAIRED,
                    partners: { some: { userId } },
                },
                select: {
                    id: true,
                    partners: {
                        where: { userId: { not: userId } },
                        select: { userId: true },
                    },
                },
            });
            if (couple === null) return null;
            const [partner] = couple.partners;
            if (partner === undefined) return null;
            return { coupleId: couple.id, partnerId: partner.userId };
        } catch (error) {
            this.logger.error('Failed to read the couple of a partner', {
                error,
            });
            throw error;
        }
    }
}
