import 'server-only';
import type { SearchPlacesUseCase } from '@cocooning/couple-client-business-logic/outings';
import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { PlaceSuggestionListResponse } from '@cocooning/couple-contract/outings';
import { OUTING_PLACE_QUERY_MAX_LENGTH } from '@cocooning/couple-shared-kernel/limits';
import { fail, type Result } from '@cocooning/shared-kernel/utils';
import { z } from 'zod';
import { invalidInput } from './outing-commands.service';

const QuerySchema = z.string().max(OUTING_PLACE_QUERY_MAX_LENGTH);

// R9: the search typed, bounded again; too short, the use case answers no place without calling the API.
export function searchPlaces(
    queryInput: unknown,
    useCase: SearchPlacesUseCase,
): Promise<Result<PlaceSuggestionListResponse, ApiError>> {
    const query = QuerySchema.safeParse(queryInput);
    if (!query.success) {
        return Promise.resolve(fail(invalidInput('Invalid place search')));
    }
    return useCase.execute(query.data);
}
