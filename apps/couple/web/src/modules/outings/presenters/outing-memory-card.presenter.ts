import { presentOutingArea } from '@cocooning/couple-client-business-logic/outings';
import type { OutingResponse } from '@cocooning/couple-contract/outings';
import { OutingVisibilityEnum } from '@cocooning/couple-shared-kernel/enums';
import { I18N_CONFIG } from '@/i18n/config';
import type {
    OutingMemoryCard,
    OutingMemoryItem,
} from '../view-models/outing-memory-card.view-model';
import type { OutingLabelIndex } from './outing-card.presenter';
import {
    outingHref,
    outingMemoryPhotoSrc,
    outingPhotoSrc,
} from './outings-href.presenter';

type OutingMemory = OutingResponse['memories'][number];

// A memory day is a calendar day (YYYY-MM-DD): read at midnight UTC and written in UTC, it never shifts a day.
const MEMORY_DAY_FORMAT = new Intl.DateTimeFormat(I18N_CONFIG.defaultLocale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
});

export const formatMemoryDay = (day: string): string =>
    MEMORY_DAY_FORMAT.format(new Date(`${day}T00:00:00Z`));

export const toOutingMemoryItem = (
    outingId: string,
    memory: OutingMemory,
): OutingMemoryItem => ({
    outingMemoryId: memory.outingMemoryId,
    day: formatMemoryDay(memory.day),
    note: memory.note,
    photoSrc: outingMemoryPhotoSrc(
        outingId,
        memory.outingMemoryId,
        memory.photoId,
    ),
});

// R12: the API sends the memories of a date the most recent first; a done date has one at least.
export const toOutingMemoryCard = (
    outing: OutingResponse,
    labels: OutingLabelIndex,
): OutingMemoryCard | null => {
    const [latest] = outing.memories;
    if (latest === undefined) return null;
    const item = toOutingMemoryItem(outing.outingId, latest);
    return {
        outingId: outing.outingId,
        href: outingHref(outing.outingId),
        name: outing.name,
        labelId: outing.labelId,
        latitude: outing.latitude,
        longitude: outing.longitude,
        areaText: presentOutingArea(outing.area),
        label: labels.get(outing.labelId) ?? null,
        latest: item,
        photoSrc:
            item.photoSrc ?? outingPhotoSrc(outing.outingId, outing.photoId),
        isPrivate: outing.visibility === OutingVisibilityEnum.PRIVATE,
    };
};
