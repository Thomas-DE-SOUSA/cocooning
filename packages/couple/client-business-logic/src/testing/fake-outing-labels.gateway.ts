import type {
    CreateOutingLabelRequest,
    EditOutingLabelRequest,
    OutingLabelListResponse,
    OutingLabelResponse,
} from '@cocooning/couple-contract/outings';
import { fail, ok, type Result } from '@cocooning/shared-kernel/utils';
import { OutingLabelsGateway } from '../outings/domain/ports/outing-labels.gateway';
import type { ApiError } from '../shared/api-error';
import { AN_EXPO_OUTING_LABEL, AN_OUTING_LABEL_LIST } from './outings-fixtures';

export type OutingLabelsGatewayCall =
    | { readonly operation: 'list' | 'createStarter' }
    | {
          readonly operation: 'create';
          readonly request: CreateOutingLabelRequest;
      }
    | {
          readonly operation: 'edit';
          readonly outingLabelId: string;
          readonly request: EditOutingLabelRequest;
      }
    | { readonly operation: 'delete'; readonly outingLabelId: string };

// The labels of the couple and one label, changed by the request, answer every call, or one refusal does.
export class FakeOutingLabelsGateway extends OutingLabelsGateway {
    readonly calls: OutingLabelsGatewayCall[] = [];
    private refusal: ApiError | null = null;

    givenRefusal(error: ApiError): void {
        this.refusal = error;
    }

    override list(): Promise<Result<OutingLabelListResponse, ApiError>> {
        return this.respond({ operation: 'list' }, AN_OUTING_LABEL_LIST);
    }

    override createStarter(): Promise<
        Result<OutingLabelListResponse, ApiError>
    > {
        return this.respond(
            { operation: 'createStarter' },
            AN_OUTING_LABEL_LIST,
        );
    }

    override create(
        request: CreateOutingLabelRequest,
    ): Promise<Result<OutingLabelResponse, ApiError>> {
        return this.respond(
            { operation: 'create', request },
            { ...AN_EXPO_OUTING_LABEL, ...request },
        );
    }

    override edit(
        outingLabelId: string,
        request: EditOutingLabelRequest,
    ): Promise<Result<OutingLabelResponse, ApiError>> {
        return this.respond(
            { operation: 'edit', outingLabelId, request },
            { ...AN_EXPO_OUTING_LABEL, outingLabelId, ...request },
        );
    }

    override delete(outingLabelId: string): Promise<Result<null, ApiError>> {
        return this.respond({ operation: 'delete', outingLabelId }, null);
    }

    private respond<T>(
        call: OutingLabelsGatewayCall,
        value: T,
    ): Promise<Result<T, ApiError>> {
        this.calls.push(call);
        return Promise.resolve(
            this.refusal === null ? ok(value) : fail(this.refusal),
        );
    }
}
