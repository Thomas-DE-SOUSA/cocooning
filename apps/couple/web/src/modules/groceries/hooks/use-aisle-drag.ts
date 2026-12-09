import { moveGroceryAisle } from '@cocooning/couple-client-business-logic/groceries';
import { useCallback, useRef, useState } from 'react';
import {
    type AisleRowMiddles,
    aisleDropIndex,
} from '../presenters/aisle-drop-index.presenter';
import type { AisleHandleProps } from '../view-models/grocery-aisles-screen.view-model';

type Drag = {
    readonly aisleId: string;
    readonly fromIndex: number;
    readonly toIndex: number;
    readonly middles: AisleRowMiddles;
};

type Options = {
    readonly aisleIds: readonly string[];
    readonly onDrop: (aisleId: string, toIndex: number) => void;
};

const ARROW_STEPS: ReadonlyMap<string, number> = new Map([
    ['ArrowUp', -1],
    ['ArrowDown', 1],
]);

const middleOf = (row: HTMLElement | undefined): number => {
    if (row === undefined) return Number.POSITIVE_INFINITY;
    const rect = row.getBoundingClientRect();
    return rect.top + rect.height / 2;
};

// R8: an aisle is dragged by its handle (pointer events, captured so the finger can leave the handle); the rows are
// measured once when it starts, and the order shown follows the finger. Arrow keys move it by one place.
export function useAisleDrag({ aisleIds, onDrop }: Options) {
    const [drag, setDrag] = useState<Drag | null>(null);
    const rowsRef = useRef(new Map<string, HTMLElement>());
    const rowRef = useCallback(
        (aisleId: string) => (row: HTMLElement | null) => {
            if (row === null) rowsRef.current.delete(aisleId);
            else rowsRef.current.set(aisleId, row);
        },
        [],
    );
    const handleProps = (aisleId: string, index: number): AisleHandleProps => ({
        onPointerDown: (event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            const middles = aisleIds.map((id) =>
                middleOf(rowsRef.current.get(id)),
            );
            setDrag({ aisleId, fromIndex: index, toIndex: index, middles });
        },
        onPointerMove: (event) => {
            if (drag === null || drag.aisleId !== aisleId) return;
            const toIndex = aisleDropIndex(
                drag.middles,
                drag.fromIndex,
                event.clientY,
            );
            if (toIndex !== drag.toIndex) setDrag({ ...drag, toIndex });
        },
        onPointerUp: () => {
            if (drag !== null && drag.toIndex !== drag.fromIndex) {
                onDrop(drag.aisleId, drag.toIndex);
            }
            setDrag(null);
        },
        onPointerCancel: () => setDrag(null),
        onKeyDown: (event) => {
            const step = ARROW_STEPS.get(event.key);
            if (step === undefined) return;
            event.preventDefault();
            onDrop(aisleId, index + step);
        },
    });
    const order =
        drag === null
            ? aisleIds
            : moveGroceryAisle(aisleIds, drag.aisleId, drag.toIndex);
    return {
        order,
        draggedAisleId: drag?.aisleId ?? null,
        rowRef,
        handleProps,
    };
}
