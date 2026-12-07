import type {
    OutingLabelResponse,
    OutingResponse,
} from '@cocooning/couple-contract/outings';

export type OutingLabelCount = {
    readonly label: OutingLabelResponse;
    readonly count: number;
};

// R11: the Étiquette group of the Filtres sheet, every label of the couple in its order with the number of dates of
// the current view that carry it.
export const countOutingsByLabel = (
    outings: readonly Pick<OutingResponse, 'labelId'>[],
    labels: readonly OutingLabelResponse[],
): readonly OutingLabelCount[] =>
    labels.map((label) => ({
        label,
        count: outings.filter(({ labelId }) => labelId === label.outingLabelId)
            .length,
    }));
