import {
    type LabelColor,
    LabelColorEnum,
} from '@cocooning/couple-shared-kernel/enums';

// Decision 0057: each label colour is a design token, light and dark; Tailwind only sees classes written in full. A
// date whose label is gone takes the neutral tint.
export const TINT_DOT: Readonly<Record<LabelColor, string>> = {
    [LabelColorEnum.SAGE]: 'bg-label-sage',
    [LabelColorEnum.ROSE]: 'bg-label-rose',
    [LabelColorEnum.TERRACOTTA]: 'bg-label-terracotta',
    [LabelColorEnum.OCHRE]: 'bg-label-ochre',
    [LabelColorEnum.SLATE]: 'bg-label-slate',
    [LabelColorEnum.PLUM]: 'bg-label-plum',
    [LabelColorEnum.MINT]: 'bg-label-mint',
    [LabelColorEnum.PEBBLE]: 'bg-label-pebble',
};

// The tile of a card without a photo: the label colour, faint, behind its icon in the full colour.
export const TINT_SOFT: Readonly<Record<LabelColor, string>> = {
    [LabelColorEnum.SAGE]: 'bg-label-sage/12 text-label-sage',
    [LabelColorEnum.ROSE]: 'bg-label-rose/12 text-label-rose',
    [LabelColorEnum.TERRACOTTA]: 'bg-label-terracotta/12 text-label-terracotta',
    [LabelColorEnum.OCHRE]: 'bg-label-ochre/12 text-label-ochre',
    [LabelColorEnum.SLATE]: 'bg-label-slate/12 text-label-slate',
    [LabelColorEnum.PLUM]: 'bg-label-plum/12 text-label-plum',
    [LabelColorEnum.MINT]: 'bg-label-mint/12 text-label-mint',
    [LabelColorEnum.PEBBLE]: 'bg-label-pebble/12 text-label-pebble',
};

export const NEUTRAL_DOT = 'bg-label-none';
export const NEUTRAL_SOFT = 'bg-label-none/12 text-label-none';
