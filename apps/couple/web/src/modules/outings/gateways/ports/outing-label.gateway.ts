import type { OutingLabelForm } from '@cocooning/couple-client-business-logic/outings';
import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { OutingLabelResponse } from '@cocooning/couple-contract/outings';
import type { Result } from '@cocooning/shared-kernel/utils';

// The labels of the couple (R7, R8): a new one comes back so that the date sheet picks it at once.
export abstract class OutingLabelGateway {
    abstract create(
        form: OutingLabelForm,
    ): Promise<Result<OutingLabelResponse, ApiError>>;
    abstract edit(
        outingLabelId: string,
        form: OutingLabelForm,
    ): Promise<Result<OutingLabelResponse, ApiError>>;
    abstract delete(outingLabelId: string): Promise<Result<null, ApiError>>;
}
