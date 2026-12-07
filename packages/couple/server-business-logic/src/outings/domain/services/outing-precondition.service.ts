import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { OutingsException } from '../exceptions/outings.exception';
import type { Outing } from '../models/outing.aggregate';
import type { OutingRepository } from '../ports/outing.repository';

export class OutingPreconditionService {
    constructor(private readonly outingRepository: OutingRepository) {}

    // R1: unknown, deleted, of another couple or private to the other partner, the answer is the same.
    async loadVisibleOuting(
        context: ExecutionContext,
        outingId: string,
    ): Promise<Outing> {
        const outing = await this.outingRepository.findVisibleById(
            context.coupleId,
            context.userId,
            outingId,
        );
        if (outing !== null) return outing;
        throw new OutingsException({
            code: OutingsExceptionCodeEnum.OUTING_NOT_FOUND,
            message: 'Outing not found',
        });
    }
}
