import {
    countOutingsByLabel,
    presentOutingMemories,
} from '@cocooning/couple-client-business-logic/outings';
import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type {
    OutingLabelResponse,
    OutingResponse,
} from '@cocooning/couple-contract/outings';
import { OutingVisibilityEnum } from '@cocooning/couple-shared-kernel/enums';
import type { OutingMemoryCard } from '../view-models/outing-memory-card.view-model';
import {
    type OutingsPage,
    type OutingsReading,
    type OutingsScreenViewModel,
    OutingsStepEnum,
    type OutingsView,
    OutingsViewEnum,
    type OutingsViewTab,
} from '../view-models/outings-screen.view-model';
import {
    indexOutingLabels,
    type OutingLabelIndex,
    toOutingCard,
} from './outing-card.presenter';
import { toOutingMemoryCard } from './outing-memory-card.presenter';
import { presentOutingsTabs } from './outings-query.presenter';
import { redirectOfRefusal } from './reading-refusal.presenter';

type ReadLists = {
    readonly planned: readonly OutingResponse[];
    readonly memories: readonly OutingResponse[];
    readonly labels: readonly OutingLabelResponse[];
};

function presentRefusal(error: ApiError, view: OutingsView): OutingsPage {
    const redirectTo = redirectOfRefusal(error, null);
    if (redirectTo !== null) return { redirectTo, viewModel: null };
    return {
        redirectTo: null,
        viewModel: {
            step: OutingsStepEnum.UNAVAILABLE,
            tabs: presentOutingsTabs(view),
            error,
        },
    };
}

// R1: « Nos dates » are the shared ones, « Mes dates » my private ones; the API sends the other's private ones to nobody.
const isInView = (outing: OutingResponse, view: OutingsView): boolean =>
    view === OutingsViewEnum.OURS
        ? outing.visibility === OutingVisibilityEnum.SHARED
        : outing.visibility === OutingVisibilityEnum.PRIVATE;

const countLabelUses = ({ planned, memories, labels }: ReadLists) =>
    Object.fromEntries(
        countOutingsByLabel([...planned, ...memories], labels).map(
            ({ label, count }) => [label.outingLabelId, count],
        ),
    );

const toMemoryCards = (
    outings: readonly OutingResponse[],
    index: OutingLabelIndex,
): readonly OutingMemoryCard[] =>
    outings.flatMap((outing) => {
        const card = toOutingMemoryCard(outing, index);
        return card === null ? [] : [card];
    });

// R12, R13: « Souvenirs » by their most recent memory, our memories and mine alone counted apart.
const presentMemoriesScreen = (
    tabs: readonly OutingsViewTab[],
    memories: readonly OutingResponse[],
    index: OutingLabelIndex,
): OutingsScreenViewModel => {
    const summary = presentOutingMemories(memories);
    return {
        step: OutingsStepEnum.MEMORIES,
        tabs,
        sharedMemoryCount: summary.sharedMemoryCount,
        privateMemoryCount: summary.privateMemoryCount,
        memories: toMemoryCards(summary.outings, index),
    };
};

function presentScreen(
    view: OutingsView,
    tabs: readonly OutingsViewTab[],
    lists: ReadLists,
): OutingsScreenViewModel {
    const index = indexOutingLabels(lists.labels);
    if (view === OutingsViewEnum.MEMORIES) {
        return presentMemoriesScreen(tabs, lists.memories, index);
    }
    return {
        step: OutingsStepEnum.PLANNED,
        view,
        tabs,
        labels: lists.labels,
        cards: lists.planned
            .filter((outing) => isInView(outing, view))
            .map((outing) => toOutingCard(outing, index)),
        labelUseCounts: countLabelUses(lists),
    };
}

// R1, R8, R12: one of the three lists of the Dates tab.
export function presentOutingsPage(
    view: OutingsView,
    { planned, memories, labels }: OutingsReading,
): OutingsPage {
    if (!planned.success) return presentRefusal(planned.error, view);
    if (!memories.success) return presentRefusal(memories.error, view);
    if (!labels.success) return presentRefusal(labels.error, view);
    return {
        redirectTo: null,
        viewModel: presentScreen(view, presentOutingsTabs(view), {
            planned: planned.value.items,
            memories: memories.value.items,
            labels: labels.value.items,
        }),
    };
}
