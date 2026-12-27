import { GroceriesExceptionCodeEnum } from '@cocooning/couple-contract/groceries';
import type { PartnerContext } from '@cocooning/shared-kernel/domain';
import { GroceriesException } from '../../domain/exceptions/groceries.exception';
import type { GroceriesExecutionContext } from '../../domain/models/groceries-execution-context';
import type { PairedCoupleProvider } from '../../domain/ports/paired-couple.provider';

// Decision 0041: the API turns the partner of the session into the context of the groceries, read from pairing, with
// the other partner whose home « Chez mon âme sœur » is (decision 0087).
export class GroceriesCoupleGuardService {
    constructor(private readonly pairedCoupleProvider: PairedCoupleProvider) {}

    // R1: the lists exist once the couple is formed; without it there are none.
    async resolveExecutionContext(
        partner: PartnerContext,
    ): Promise<GroceriesExecutionContext> {
        const couple = await this.pairedCoupleProvider.findPairedCoupleOf(
            partner.userId,
        );
        if (couple !== null) {
            return {
                coupleId: couple.coupleId,
                userId: partner.userId,
                partnerId: couple.partnerId,
            };
        }
        throw new GroceriesException({
            code: GroceriesExceptionCodeEnum.GROCERY_COUPLE_NOT_PAIRED,
            message: 'The groceries need a formed couple',
        });
    }
}
