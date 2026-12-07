import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { OutingResponse } from '@cocooning/couple-contract/outings';
import {
    OutingStatusEnum,
    OutingVisibilityEnum,
} from '@cocooning/couple-shared-kernel/enums';
import {
    type OutingLink,
    type OutingPage,
    OutingPageStepEnum,
    type OutingReading,
} from '../view-models/outing-page.view-model';
import { OutingsViewEnum } from '../view-models/outings-screen.view-model';
import { indexOutingLabels, toOutingCard } from './outing-card.presenter';
import { presentOutingEdition } from './outing-form.presenter';
import { toOutingMemoryItem } from './outing-memory-card.presenter';
import { outingsViewHref } from './outings-href.presenter';
import { redirectOfRefusal } from './reading-refusal.presenter';

const OUR_DATES = outingsViewHref(OutingsViewEnum.OURS);
const WWW_PREFIX = /^www\./;

function presentRefusal(error: ApiError): OutingPage {
    const route = redirectOfRefusal(error, OUR_DATES);
    if (route !== null) return { redirectTo: route, viewModel: null };
    return {
        redirectTo: null,
        viewModel: {
            step: OutingPageStepEnum.UNAVAILABLE,
            error,
            backHref: OUR_DATES,
        },
    };
}

const linkOf = (link: string | null): OutingLink | null => {
    if (!URL.canParse(link ?? '')) return null;
    const href = link as string;
    return { href, domain: new URL(href).hostname.replace(WWW_PREFIX, '') };
};

// The list the date belongs to: « Souvenirs » once done, « Nos dates » or « Mes dates » before.
const backHrefOf = (outing: OutingResponse): string => {
    if (outing.status === OutingStatusEnum.DONE) {
        return outingsViewHref(OutingsViewEnum.MEMORIES);
    }
    return outing.visibility === OutingVisibilityEnum.SHARED
        ? OUR_DATES
        : outingsViewHref(OutingsViewEnum.MINE);
};

// R1 to R14: a date opened from a list; a date gone, or a private date of the other, goes back to « Nos dates ».
export function presentOutingPage(
    { outing, labels }: OutingReading,
    today: string,
): OutingPage {
    if (!outing.success) return presentRefusal(outing.error);
    if (!labels.success) return presentRefusal(labels.error);
    const index = indexOutingLabels(labels.value.items);
    const value = outing.value;
    return {
        redirectTo: null,
        viewModel: {
            step: OutingPageStepEnum.OUTING,
            outing: {
                card: toOutingCard(value, index),
                note: value.note,
                link: linkOf(value.link),
                isDone: value.status === OutingStatusEnum.DONE,
                memories: value.memories.map((memory) =>
                    toOutingMemoryItem(value.outingId, memory),
                ),
                backHref: backHrefOf(value),
                labels: labels.value.items,
                edition: presentOutingEdition(value),
                today,
            },
        },
    };
}
