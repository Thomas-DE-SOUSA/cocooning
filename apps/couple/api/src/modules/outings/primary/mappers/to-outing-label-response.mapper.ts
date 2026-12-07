import type {
    OutingLabelListResponse,
    OutingLabelResponse,
} from '@cocooning/couple-contract/outings';
import type { OutingLabelView } from '@cocooning/couple-server-business-logic/outings';

// Dates cross the wire as ISO strings (contracts.md rule 4).
export const toOutingLabelResponse = (
    view: OutingLabelView,
): OutingLabelResponse => ({
    ...view,
    updatedAt: view.updatedAt.toISOString(),
});

export const toOutingLabelListResponse = (
    views: ReadonlyArray<OutingLabelView>,
): OutingLabelListResponse => ({
    items: views.map(toOutingLabelResponse),
});
