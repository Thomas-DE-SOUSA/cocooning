import {
    type OutingListMode,
    OutingListModeEnum,
} from '@cocooning/couple-client-business-logic/outings';
import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { MODE_PARAM } from '../data/outings-mode-param';
import { VIEW_PARAM } from '../data/outings-view-param';
import type { PlannedOutingsView } from '../view-models/outings-screen.view-model';

type SearchParams = Readonly<Record<string, string | string[] | undefined>>;

// R15: /dates?mode=MAP shows the map; any other value, or none, the list.
export function presentOutingListMode(
    searchParams: SearchParams,
): OutingListMode {
    return searchParams[MODE_PARAM] === OutingListModeEnum.MAP
        ? OutingListModeEnum.MAP
        : OutingListModeEnum.LIST;
}

// The address of the view in a mode, so that reloading the page keeps the map.
export const outingListModeHref = (
    view: PlannedOutingsView,
    mode: OutingListMode,
): string => {
    const params = new URLSearchParams({ [VIEW_PARAM]: view });
    if (mode === OutingListModeEnum.MAP) params.set(MODE_PARAM, mode);
    return `${WebRouterEnum.OUTINGS}?${params.toString()}`;
};
