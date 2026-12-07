import type { OutingResponse } from '@cocooning/couple-contract/outings';
import type { OutingLabelKind } from '@cocooning/couple-shared-kernel/enums';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { OutingsGateway } from '../../domain/ports/outings.gateway';
import { toCreateOutingRequest } from '../mappers/outing-request.mapper';
import type { OutingForm } from '../schemas/outing-form.zod';

// R1, R3 to R5: a new date, ours or mine; the kind of its label says whether its cuisine is sent.
export class CreateOutingUseCase {
    constructor(private readonly outingsGateway: OutingsGateway) {}

    execute(
        form: OutingForm,
        labelKind: OutingLabelKind,
    ): Promise<Result<OutingResponse, ApiError>> {
        return this.outingsGateway.create(
            toCreateOutingRequest(form, labelKind),
        );
    }
}
