import type { OutingListMode } from '@cocooning/couple-client-business-logic/outings';
import { useState } from 'react';
import { outingListModeHref } from '../presenters/outing-list-mode.presenter';
import type { PlannedOutingsView } from '../view-models/outings-screen.view-model';

// R15: list or map, chosen in the browser and kept in the address without reading the page again (like the day of the
// agenda, decision 0048), so that a reload or the way back from a date keeps the map.
export function useOutingListMode(
    view: PlannedOutingsView,
    initialMode: OutingListMode,
) {
    const [mode, setMode] = useState(initialMode);
    return {
        mode,
        choose: (chosen: OutingListMode) => {
            setMode(chosen);
            window.history.replaceState(
                null,
                '',
                outingListModeHref(view, chosen),
            );
        },
    };
}
