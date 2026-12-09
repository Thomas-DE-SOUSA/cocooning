import { GroceriesExceptionCodeEnum } from '@cocooning/couple-contract/groceries';
import type {
    ExecutionContext,
    PartnerContext,
} from '@cocooning/shared-kernel/domain';
import { GroceriesException } from '../../domain/exceptions/groceries.exception';
import type { PairedCoupleProvider } from '../../domain/ports/paired-couple.provider';

// Decision 0041: the API turns the partner of the session into the context of the groceries, read from pairing.
export class GroceriesCoupleGuardService {
    constructor(private readonly pairedCoupleProvider: PairedCoupleProvider) {}

    // R1: the lists exist once the couple is formed; without it there are none.
    async resolveExecutionContext(
        partner: PartnerContext,
    ): Promise<ExecutionContext> {
        const coupleId = await this.pairedCoupleProvider.findPairedCoupleIdOf(
            partner.userId,
        );
        if (coupleId !== null) return { coupleId, userId: partner.userId };
        throw new GroceriesException({
            code: GroceriesExceptionCodeEnum.GROCERY_COUPLE_NOT_PAIRED,
            message: 'The groceries need a formed couple',
        });
    }
}
