import {
    type WishTint,
    WishTintEnum,
} from '../../view-models/wish-card.view-model';

// Decision 0057: each tint is a design token, light and dark; Tailwind only sees classes written in full.
export const TINT_DOT: Readonly<Record<WishTint, string>> = {
    [WishTintEnum.SAGE]: 'bg-label-sage',
    [WishTintEnum.ROSE]: 'bg-label-rose',
    [WishTintEnum.TERRACOTTA]: 'bg-label-terracotta',
    [WishTintEnum.OCHRE]: 'bg-label-ochre',
    [WishTintEnum.SLATE]: 'bg-label-slate',
    [WishTintEnum.PLUM]: 'bg-label-plum',
    [WishTintEnum.MINT]: 'bg-label-mint',
    [WishTintEnum.PEBBLE]: 'bg-label-pebble',
    [WishTintEnum.NEUTRAL]: 'bg-label-none',
};

// The photo area without a photo: the label colour, faint, behind its icon in the full colour.
export const TINT_SOFT: Readonly<Record<WishTint, string>> = {
    [WishTintEnum.SAGE]: 'bg-label-sage/12 text-label-sage',
    [WishTintEnum.ROSE]: 'bg-label-rose/12 text-label-rose',
    [WishTintEnum.TERRACOTTA]: 'bg-label-terracotta/12 text-label-terracotta',
    [WishTintEnum.OCHRE]: 'bg-label-ochre/12 text-label-ochre',
    [WishTintEnum.SLATE]: 'bg-label-slate/12 text-label-slate',
    [WishTintEnum.PLUM]: 'bg-label-plum/12 text-label-plum',
    [WishTintEnum.MINT]: 'bg-label-mint/12 text-label-mint',
    [WishTintEnum.PEBBLE]: 'bg-label-pebble/12 text-label-pebble',
    [WishTintEnum.NEUTRAL]: 'bg-label-none/12 text-label-none',
};

export const TINT_BORDER: Readonly<Record<WishTint, string>> = {
    [WishTintEnum.SAGE]: 'border-label-sage',
    [WishTintEnum.ROSE]: 'border-label-rose',
    [WishTintEnum.TERRACOTTA]: 'border-label-terracotta',
    [WishTintEnum.OCHRE]: 'border-label-ochre',
    [WishTintEnum.SLATE]: 'border-label-slate',
    [WishTintEnum.PLUM]: 'border-label-plum',
    [WishTintEnum.MINT]: 'border-label-mint',
    [WishTintEnum.PEBBLE]: 'border-label-pebble',
    [WishTintEnum.NEUTRAL]: 'border-label-none',
};

// R9: a wish set aside loses its colour.
export const SET_ASIDE_SOFT = 'bg-border text-label-none';
