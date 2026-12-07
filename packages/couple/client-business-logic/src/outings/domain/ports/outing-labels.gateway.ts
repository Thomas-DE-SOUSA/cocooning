import type {
    CreateOutingLabelRequest,
    EditOutingLabelRequest,
    OutingLabelListResponse,
    OutingLabelResponse,
} from '@cocooning/couple-contract/outings';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';

// The date labels of the couple (R7, R8); every call acts for the signed-in partner, the API finds the couple.
export abstract class OutingLabelsGateway {
    abstract list(): Promise<Result<OutingLabelListResponse, ApiError>>;
    abstract createStarter(): Promise<
        Result<OutingLabelListResponse, ApiError>
    >;
    abstract create(
        request: CreateOutingLabelRequest,
    ): Promise<Result<OutingLabelResponse, ApiError>>;
    abstract edit(
        outingLabelId: string,
        request: EditOutingLabelRequest,
    ): Promise<Result<OutingLabelResponse, ApiError>>;
    abstract delete(outingLabelId: string): Promise<Result<null, ApiError>>;
}
