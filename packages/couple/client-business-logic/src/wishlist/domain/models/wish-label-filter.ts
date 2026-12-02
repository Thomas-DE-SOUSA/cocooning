type Labelled = { readonly labelId: string | null };

// R6: the list filtered by one wish label, or whole without one; the order of R4 is kept.
export const filterWishesByLabel = <T extends Labelled>(
    wishes: readonly T[],
    labelId: string | null,
): readonly T[] =>
    labelId === null
        ? wishes
        : wishes.filter((wish) => wish.labelId === labelId);
