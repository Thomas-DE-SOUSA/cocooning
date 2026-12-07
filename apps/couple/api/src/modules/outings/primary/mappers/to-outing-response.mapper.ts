import type {
    OutingListResponse,
    OutingResponse,
} from '@cocooning/couple-contract/outings';
import type { OutingView } from '@cocooning/couple-server-business-logic/outings';

// Dates cross the wire as ISO strings (contracts.md rule 4).
export const toOutingResponse = (view: OutingView): OutingResponse => ({
    ...view,
    memories: [...view.memories],
    updatedAt: view.updatedAt.toISOString(),
});

export const toOutingListResponse = (
    views: ReadonlyArray<OutingView>,
): OutingListResponse => ({ items: views.map(toOutingResponse) });
