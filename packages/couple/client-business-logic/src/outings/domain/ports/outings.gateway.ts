import type {
    CreateOutingRequest,
    EditOutingMemoryRequest,
    EditOutingRequest,
    MarkOutingDoneRequest,
    OutingListResponse,
    OutingResponse,
} from '@cocooning/couple-contract/outings';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';

// The dates of the couple (R1, R2, R12 to R14); every call acts for the signed-in partner, the API finds the couple
// and answers the other's private date as an unknown one (decision 0041).
export abstract class OutingsGateway {
    abstract listPlanned(): Promise<Result<OutingListResponse, ApiError>>;
    abstract listMemories(): Promise<Result<OutingListResponse, ApiError>>;
    abstract get(outingId: string): Promise<Result<OutingResponse, ApiError>>;
    abstract create(
        request: CreateOutingRequest,
    ): Promise<Result<OutingResponse, ApiError>>;
    abstract edit(
        outingId: string,
        request: EditOutingRequest,
    ): Promise<Result<OutingResponse, ApiError>>;
    abstract delete(outingId: string): Promise<Result<null, ApiError>>;
    abstract share(outingId: string): Promise<Result<OutingResponse, ApiError>>;
    abstract makePrivate(
        outingId: string,
    ): Promise<Result<OutingResponse, ApiError>>;
    abstract markDone(
        outingId: string,
        request: MarkOutingDoneRequest,
    ): Promise<Result<OutingResponse, ApiError>>;
    abstract revisit(
        outingId: string,
    ): Promise<Result<OutingResponse, ApiError>>;
    abstract editMemory(
        outingId: string,
        outingMemoryId: string,
        request: EditOutingMemoryRequest,
    ): Promise<Result<OutingResponse, ApiError>>;
}
