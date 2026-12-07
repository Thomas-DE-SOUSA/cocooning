import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { OUTING_LABEL_MAX_COUNT } from '@cocooning/couple-shared-kernel/limits';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { OutingsException } from '../exceptions/outings.exception';
import type { OutingLabel } from '../models/outing-label.aggregate';
import type { OutingLabelRepository } from '../ports/outing-label.repository';
import type { OutingRepository } from '../ports/outing.repository';

export class OutingLabelPreconditionService {
    constructor(
        private readonly outingLabelRepository: OutingLabelRepository,
        private readonly outingRepository: OutingRepository,
    ) {}

    // R3, R7: unknown, deleted or of another couple, the answer is the same.
    async loadOutingLabel(
        context: ExecutionContext,
        outingLabelId: string,
    ): Promise<OutingLabel> {
        const label = await this.outingLabelRepository.findById(
            context.coupleId,
            outingLabelId,
        );
        if (label !== null) return label;
        throw new OutingsException({
            code: OutingsExceptionCodeEnum.OUTING_LABEL_NOT_FOUND,
            message: 'Outing label not found',
        });
    }

    // R7: at most OUTING_LABEL_MAX_COUNT live labels; two creations at the same instant may pass it, a known limit.
    async ensureLabelRoomLeft(context: ExecutionContext): Promise<void> {
        const count = await this.outingLabelRepository.countLive(
            context.coupleId,
        );
        if (count < OUTING_LABEL_MAX_COUNT) return;
        throw new OutingsException({
            code: OutingsExceptionCodeEnum.OUTING_LABEL_LIMIT_REACHED,
            message: 'The couple has as many outing labels as allowed',
            context: { max: OUTING_LABEL_MAX_COUNT },
        });
    }

    // R8: a label carried by a date the reader sees is not deleted, and the refusal says by how many. The other
    // partner's private dates are not counted: the count would betray them (R1, gap outings 001).
    async ensureLabelUnused(
        context: ExecutionContext,
        label: OutingLabel,
    ): Promise<void> {
        const outingCount = await this.outingRepository.countVisibleWithLabel(
            context.coupleId,
            context.userId,
            label.id.getValue(),
        );
        if (outingCount === 0) return;
        throw new OutingsException({
            code: OutingsExceptionCodeEnum.OUTING_LABEL_IN_USE,
            message: 'The outing label is carried by outings',
            context: { outingCount },
        });
    }
}
