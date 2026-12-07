import type {
    CreateOutingRequest,
    EditOutingMemoryRequest,
    EditOutingRequest,
    MarkOutingDoneRequest,
    OutingListResponse,
} from '@cocooning/couple-contract/outings';
import {
    OutingStatusEnum,
    OutingVisibilityEnum,
} from '@cocooning/couple-shared-kernel/enums';
import { fail, ok, type Result } from '@cocooning/shared-kernel/utils';
import { OutingsGateway } from '../outings/domain/ports/outings.gateway';
import type { ApiError } from '../shared/api-error';
import {
    A_DONE_OUTING,
    A_PLANNED_OUTING_LIST,
    AN_OUTING,
    AN_OUTING_MEMORY_LIST,
} from './outings-fixtures';

type OutingId = { readonly outingId: string };

export type OutingsGatewayCall =
    | { readonly operation: 'listPlanned' | 'listMemories' }
    | { readonly operation: 'create'; readonly request: CreateOutingRequest }
    | (OutingId & {
          readonly operation: 'edit';
          readonly request: EditOutingRequest;
      })
    | (OutingId & {
          readonly operation:
              'get' | 'delete' | 'share' | 'makePrivate' | 'revisit';
      })
    | (OutingId & {
          readonly operation: 'markDone';
          readonly request: MarkOutingDoneRequest;
      })
    | (OutingId & {
          readonly operation: 'editMemory';
          readonly outingMemoryId: string;
          readonly request: EditOutingMemoryRequest;
      });

const { SHARED, PRIVATE } = OutingVisibilityEnum;

// The lists and one date, changed by the request, answer every call, or one refusal does.
export class FakeOutingsGateway extends OutingsGateway {
    readonly calls: OutingsGatewayCall[] = [];
    private refusal: ApiError | null = null;

    givenRefusal(error: ApiError): void {
        this.refusal = error;
    }

    override listPlanned(): Promise<Result<OutingListResponse, ApiError>> {
        return this.respond(
            { operation: 'listPlanned' },
            A_PLANNED_OUTING_LIST,
        );
    }

    override listMemories(): Promise<Result<OutingListResponse, ApiError>> {
        return this.respond(
            { operation: 'listMemories' },
            AN_OUTING_MEMORY_LIST,
        );
    }

    override get(outingId: string) {
        return this.respond(
            { operation: 'get', outingId },
            { ...AN_OUTING, outingId },
        );
    }

    override create(request: CreateOutingRequest) {
        return this.respond(
            { operation: 'create', request },
            { ...AN_OUTING, ...request },
        );
    }

    override edit(outingId: string, request: EditOutingRequest) {
        return this.respond(
            { operation: 'edit', outingId, request },
            { ...AN_OUTING, outingId, ...request },
        );
    }

    override delete(outingId: string) {
        return this.respond({ operation: 'delete', outingId }, null);
    }

    override share(outingId: string) {
        return this.respond(
            { operation: 'share', outingId },
            { ...AN_OUTING, outingId, visibility: SHARED },
        );
    }

    override makePrivate(outingId: string) {
        return this.respond(
            { operation: 'makePrivate', outingId },
            { ...AN_OUTING, outingId, visibility: PRIVATE },
        );
    }

    override markDone(outingId: string, request: MarkOutingDoneRequest) {
        return this.respond(
            { operation: 'markDone', outingId, request },
            { ...A_DONE_OUTING, outingId },
        );
    }

    override revisit(outingId: string) {
        return this.respond(
            { operation: 'revisit', outingId },
            { ...A_DONE_OUTING, outingId, status: OutingStatusEnum.PLANNED },
        );
    }

    override editMemory(
        outingId: string,
        outingMemoryId: string,
        request: EditOutingMemoryRequest,
    ) {
        return this.respond(
            { operation: 'editMemory', outingId, outingMemoryId, request },
            { ...A_DONE_OUTING, outingId },
        );
    }

    private respond<T>(
        call: OutingsGatewayCall,
        value: T,
    ): Promise<Result<T, ApiError>> {
        this.calls.push(call);
        return Promise.resolve(
            this.refusal === null ? ok(value) : fail(this.refusal),
        );
    }
}
