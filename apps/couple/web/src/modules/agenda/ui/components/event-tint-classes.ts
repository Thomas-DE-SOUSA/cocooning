import {
    type EventTint,
    EventTintEnum,
} from '../../view-models/event-tint.view-model';

// Decision 0057: each tint is a design token, light and dark; Tailwind only sees classes written in full.
export const TINT_FILL: Readonly<Record<EventTint, string>> = {
    [EventTintEnum.SAGE]: 'bg-label-sage',
    [EventTintEnum.ROSE]: 'bg-label-rose',
    [EventTintEnum.TERRACOTTA]: 'bg-label-terracotta',
    [EventTintEnum.OCHRE]: 'bg-label-ochre',
    [EventTintEnum.SLATE]: 'bg-label-slate',
    [EventTintEnum.PLUM]: 'bg-label-plum',
    [EventTintEnum.MINT]: 'bg-label-mint',
    [EventTintEnum.PEBBLE]: 'bg-label-pebble',
    [EventTintEnum.NEUTRAL]: 'bg-label-none',
};

export const TINT_BORDER: Readonly<Record<EventTint, string>> = {
    [EventTintEnum.SAGE]: 'border-label-sage',
    [EventTintEnum.ROSE]: 'border-label-rose',
    [EventTintEnum.TERRACOTTA]: 'border-label-terracotta',
    [EventTintEnum.OCHRE]: 'border-label-ochre',
    [EventTintEnum.SLATE]: 'border-label-slate',
    [EventTintEnum.PLUM]: 'border-label-plum',
    [EventTintEnum.MINT]: 'border-label-mint',
    [EventTintEnum.PEBBLE]: 'border-label-pebble',
    [EventTintEnum.NEUTRAL]: 'border-label-none',
};

// A bar of the month grid (decision 0084): a light wash of its colour, a bit stronger in the dark.
export const TINT_WASH: Readonly<Record<EventTint, string>> = {
    [EventTintEnum.SAGE]: 'bg-label-sage/20 dark:bg-label-sage/30',
    [EventTintEnum.ROSE]: 'bg-label-rose/20 dark:bg-label-rose/30',
    [EventTintEnum.TERRACOTTA]:
        'bg-label-terracotta/20 dark:bg-label-terracotta/30',
    [EventTintEnum.OCHRE]: 'bg-label-ochre/20 dark:bg-label-ochre/30',
    [EventTintEnum.SLATE]: 'bg-label-slate/20 dark:bg-label-slate/30',
    [EventTintEnum.PLUM]: 'bg-label-plum/20 dark:bg-label-plum/30',
    [EventTintEnum.MINT]: 'bg-label-mint/20 dark:bg-label-mint/30',
    [EventTintEnum.PEBBLE]: 'bg-label-pebble/20 dark:bg-label-pebble/30',
    [EventTintEnum.NEUTRAL]: 'bg-label-none/20 dark:bg-label-none/30',
};

// A bar of my private event is an outline of its colour (R7).
export const TINT_OUTLINE: Readonly<Record<EventTint, string>> = {
    [EventTintEnum.SAGE]: 'ring-label-sage',
    [EventTintEnum.ROSE]: 'ring-label-rose',
    [EventTintEnum.TERRACOTTA]: 'ring-label-terracotta',
    [EventTintEnum.OCHRE]: 'ring-label-ochre',
    [EventTintEnum.SLATE]: 'ring-label-slate',
    [EventTintEnum.PLUM]: 'ring-label-plum',
    [EventTintEnum.MINT]: 'ring-label-mint',
    [EventTintEnum.PEBBLE]: 'ring-label-pebble',
    [EventTintEnum.NEUTRAL]: 'ring-label-none',
};
