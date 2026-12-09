// The vertical middle of each aisle row, measured when the drag starts, in the order shown then.
export type AisleRowMiddles = ReadonlyArray<number>;

// R8: where a dragged aisle lands: before the first row whose middle is below the finger, the others keeping their
// place (the dragged row itself is skipped). Past the last middle, at the end.
export function aisleDropIndex(
    middles: AisleRowMiddles,
    draggedIndex: number,
    pointerY: number,
): number {
    const others = middles.filter((_, index) => index !== draggedIndex);
    const before = others.findIndex((middle) => pointerY < middle);
    return before === -1 ? others.length : before;
}
