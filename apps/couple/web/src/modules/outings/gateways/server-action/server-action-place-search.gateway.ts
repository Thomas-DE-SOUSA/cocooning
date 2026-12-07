import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { PlaceSuggestionListResponse } from '@cocooning/couple-contract/outings';
import type { Result } from '@cocooning/shared-kernel/utils';
import { runServerAction } from '@/shared/application/server-action/run-server-action';
import { PlaceSearchGateway } from '../ports/place-search.gateway';
import { OUTINGS_UNREACHABLE } from './outings-unreachable';

type SearchAction = (
    query: string,
) => Promise<Result<PlaceSuggestionListResponse, ApiError>>;

// The action bounds the query again (core-frontend.md rule 14).
export class ServerActionPlaceSearchGateway extends PlaceSearchGateway {
    constructor(private readonly searchAction: SearchAction) {
        super();
    }

    override search(query: string) {
        return runServerAction(
            () => this.searchAction(query),
            OUTINGS_UNREACHABLE,
        );
    }
}
