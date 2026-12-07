import type { OutingResponse } from '@cocooning/couple-contract/outings';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { OutingsGateway } from '../../domain/ports/outings.gateway';

// R2: one of my private dates goes into « Nos dates ».
export class ShareOutingUseCase {
    constructor(private readonly outingsGateway: OutingsGateway) {}

    execute(outingId: string): Promise<Result<OutingResponse, ApiError>> {
        return this.outingsGateway.share(outingId);
    }
}
