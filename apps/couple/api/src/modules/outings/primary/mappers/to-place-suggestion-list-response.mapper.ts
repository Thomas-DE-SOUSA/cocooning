import type { PlaceSuggestionListResponse } from '@cocooning/couple-contract/outings';
import type { PlaceSuggestionView } from '@cocooning/couple-server-business-logic/outings';

export const toPlaceSuggestionListResponse = (
    views: ReadonlyArray<PlaceSuggestionView>,
): PlaceSuggestionListResponse => ({ items: [...views] });
