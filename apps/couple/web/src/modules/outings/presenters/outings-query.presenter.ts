import { VIEW_PARAM } from '../data/outings-view-param';
import {
    type OutingsView,
    OutingsViewEnum,
    type OutingsViewTab,
} from '../view-models/outings-screen.view-model';
import { outingsViewHref } from './outings-href.presenter';

type SearchParams = Readonly<Record<string, string | string[] | undefined>>;

const VIEWS: readonly string[] = Object.values(OutingsViewEnum);

const isView = (value: unknown): value is OutingsView =>
    typeof value === 'string' && VIEWS.includes(value);

// /dates?view=: « Nos dates » when the view is missing or unknown.
export function presentOutingsView(searchParams: SearchParams): OutingsView {
    const view = searchParams[VIEW_PARAM];
    return isView(view) ? view : OutingsViewEnum.OURS;
}

// « Nos dates », « Mes dates », « Souvenirs », the current one marked.
export const presentOutingsTabs = (
    current: OutingsView,
): readonly OutingsViewTab[] =>
    Object.values(OutingsViewEnum).map((view) => ({
        view,
        href: outingsViewHref(view),
        isCurrent: view === current,
    }));
