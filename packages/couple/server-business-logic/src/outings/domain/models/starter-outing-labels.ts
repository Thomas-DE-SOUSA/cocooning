import {
    type LabelColor,
    LabelColorEnum,
    type OutingLabelKind,
    OutingLabelKindEnum,
} from '@cocooning/couple-shared-kernel/enums';

export type StarterOutingLabel = {
    readonly name: string;
    readonly color: LabelColor;
    readonly kind: OutingLabelKind;
};

// R7, decision 0069: the labels a couple starts with, in this order, the tints of the mockup `Dates`.
// The migration that creates the tables writes the same five for the couples already formed.
export const STARTER_OUTING_LABELS: ReadonlyArray<StarterOutingLabel> = [
    {
        name: 'Restaurant',
        color: LabelColorEnum.ROSE,
        kind: OutingLabelKindEnum.RESTAURANT,
    },
    {
        name: 'Bar',
        color: LabelColorEnum.PLUM,
        kind: OutingLabelKindEnum.CUSTOM,
    },
    {
        name: 'Expo',
        color: LabelColorEnum.SLATE,
        kind: OutingLabelKindEnum.CUSTOM,
    },
    {
        name: 'Voyage',
        color: LabelColorEnum.MINT,
        kind: OutingLabelKindEnum.CUSTOM,
    },
    {
        name: 'Balade',
        color: LabelColorEnum.SAGE,
        kind: OutingLabelKindEnum.CUSTOM,
    },
];
