import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import type {
    ExecutionContext,
    PartnerContext,
} from '@cocooning/shared-kernel/domain';
import { OutingsException } from '../../domain/exceptions/outings.exception';
import type { PairedCoupleProvider } from '../../domain/ports/paired-couple.provider';

// Decision 0041: the API turns the partner of the session into the context of the dates, read from pairing (decision 0006).
export class OutingsCoupleGuardService {
    constructor(private readonly pairedCoupleProvider: PairedCoupleProvider) {}

    // Decision 0041: without a formed couple there are no dates.
    async resolveExecutionContext(
        partner: PartnerContext,
    ): Promise<ExecutionContext> {
        const coupleId = await this.pairedCoupleProvider.findPairedCoupleIdOf(
            partner.userId,
        );
        if (coupleId !== null) return { coupleId, userId: partner.userId };
        throw new OutingsException({
            code: OutingsExceptionCodeEnum.OUTING_COUPLE_NOT_PAIRED,
            message: 'The dates need a formed couple',
        });
    }
}
