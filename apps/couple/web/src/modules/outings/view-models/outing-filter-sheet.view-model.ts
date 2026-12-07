import type { OutingFilterChoice } from '@cocooning/couple-client-business-logic/outings';

// One option of the Filtres sheet, or one chip under the search (R11); its words come from the view.
export type OutingFilterOption = {
    readonly choice: OutingFilterChoice;
    readonly isChosen: boolean;
};

export type OutingFilterGroups = {
    readonly labels: readonly (OutingFilterOption & {
        readonly name: string;
        readonly count: number;
    })[];
    readonly priceRanges: readonly OutingFilterOption[];
    readonly topDistricts: readonly OutingFilterOption[];
    readonly otherDistricts: readonly OutingFilterOption[];
    readonly widerAreas: readonly OutingFilterOption[];
    readonly cuisines: readonly OutingFilterOption[];
};
