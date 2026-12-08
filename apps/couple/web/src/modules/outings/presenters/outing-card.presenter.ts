import {
    formatOutingPrice,
    presentOutingArea,
} from '@cocooning/couple-client-business-logic/outings';
import type {
    OutingLabelResponse,
    OutingResponse,
} from '@cocooning/couple-contract/outings';
import { OutingVisibilityEnum } from '@cocooning/couple-shared-kernel/enums';
import { I18N_CONFIG } from '@/i18n/config';
import type { OutingCard } from '../view-models/outing-card.view-model';
import { outingHref, outingPhotoSrc } from './outings-href.presenter';

export type OutingLabelIndex = ReadonlyMap<string, OutingLabelResponse>;

export const indexOutingLabels = (
    labels: readonly OutingLabelResponse[],
): OutingLabelIndex =>
    new Map(labels.map((label) => [label.outingLabelId, label]));

// R3, R4, R10: a date as its card shows it, and the fields the search and the filters read.
export const toOutingCard = (
    outing: OutingResponse,
    labels: OutingLabelIndex,
): OutingCard => ({
    outingId: outing.outingId,
    href: outingHref(outing.outingId),
    name: outing.name,
    address: outing.address,
    cuisine: outing.cuisine,
    labelId: outing.labelId,
    priceRange: outing.priceRange,
    area: outing.area,
    isOwner: outing.isOwner,
    latitude: outing.latitude,
    longitude: outing.longitude,
    areaText: presentOutingArea(outing.area),
    price: formatOutingPrice(outing, I18N_CONFIG.defaultLocale),
    label: labels.get(outing.labelId) ?? null,
    isShared: outing.visibility === OutingVisibilityEnum.SHARED,
    photoSrc: outingPhotoSrc(outing.outingId, outing.photoId),
});
