import type { OutingResponse } from '@cocooning/couple-contract/outings';
import type { OutingLabelKind } from '@cocooning/couple-shared-kernel/enums';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { OutingsGateway } from '../../domain/ports/outings.gateway';
import { toOutingDetailsRequest } from '../mappers/outing-request.mapper';
import type { OutingForm } from '../schemas/outing-form.zod';

// R1, R3: whoever sees the date sends every detail again; its visibility changes only by sharing or making it private.
export class EditOutingUseCase {
    constructor(private readonly outingsGateway: OutingsGateway) {}

    execute(
        outingId: string,
        form: OutingForm,
        labelKind: OutingLabelKind,
    ): Promise<Result<OutingResponse, ApiError>> {
        return this.outingsGateway.edit(
            outingId,
            toOutingDetailsRequest(form, labelKind),
        );
    }
}
