// R12 of agenda, R6 of wishlist (decision 0061): the eight tints of the palette a label takes, set for both themes by the PWA.
export const LabelColorEnum = {
    SAGE: 'SAGE',
    ROSE: 'ROSE',
    TERRACOTTA: 'TERRACOTTA',
    OCHRE: 'OCHRE',
    SLATE: 'SLATE',
    PLUM: 'PLUM',
    MINT: 'MINT',
    PEBBLE: 'PEBBLE',
} as const;

export type LabelColor = (typeof LabelColorEnum)[keyof typeof LabelColorEnum];
