import type { CSSProperties } from 'react';

const DAYS_PER_WEEK = 7;
const WEEK_LANE_HEIGHT = 18;

const GAP = 2;

export type WeekSlot = {
    readonly column: number;
    readonly span: number;
    readonly lane: number;
    readonly isOpenLeft: boolean;
    readonly isOpenRight: boolean;
};

// Where a bar or a « +N » sits in a week: its day columns, its lane under the day numbers (decision 0084). A small gap
// keeps it off the next day, except on a side where it goes on into the week before or after.
export function weekSlotStyle(slot: WeekSlot): CSSProperties {
    const left = slot.isOpenLeft ? 0 : GAP;
    const right = slot.isOpenRight ? 0 : GAP;
    return {
        left: `calc(${(slot.column * 100) / DAYS_PER_WEEK}% + ${left}px)`,
        width: `calc(${(slot.span * 100) / DAYS_PER_WEEK}% - ${left + right}px)`,
        top: slot.lane * WEEK_LANE_HEIGHT,
        height: WEEK_LANE_HEIGHT - GAP,
    };
}
