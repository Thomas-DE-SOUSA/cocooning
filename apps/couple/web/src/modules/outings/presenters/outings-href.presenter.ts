import { resolveRoute } from '@cocooning/client-infrastructure/shared/http';
import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { VIEW_PARAM } from '../data/outings-view-param';
import type { OutingsView } from '../view-models/outings-screen.view-model';

const SAME_ORIGIN = '';
const PHOTO_VERSION_PARAM = 'v';

// /dates?view=: one of the three lists of the Dates tab (decision 0070).
export const outingsViewHref = (view: OutingsView): string =>
    `${WebRouterEnum.OUTINGS}?${new URLSearchParams({ [VIEW_PARAM]: view }).toString()}`;

export const outingHref = (outingId: string): string =>
    resolveRoute(SAME_ORIGIN, WebRouterEnum.OUTING, { outingId });

const versioned = (route: string, photoId: string): string =>
    `${route}?${new URLSearchParams({ [PHOTO_VERSION_PARAM]: photoId }).toString()}`;

// R3: each new photo has a new id, so a new address: the phone never shows the photo it replaced.
export const outingPhotoSrc = (
    outingId: string,
    photoId: string | null,
): string | null =>
    photoId === null
        ? null
        : versioned(
              resolveRoute(SAME_ORIGIN, WebRouterEnum.OUTING_PHOTO_FILE, {
                  outingId,
              }),
              photoId,
          );

// R12: the photo of a memory, served like the photo of its date.
export const outingMemoryPhotoSrc = (
    outingId: string,
    outingMemoryId: string,
    photoId: string | null,
): string | null =>
    photoId === null
        ? null
        : versioned(
              resolveRoute(
                  SAME_ORIGIN,
                  WebRouterEnum.OUTING_MEMORY_PHOTO_FILE,
                  { outingId, outingMemoryId },
              ),
              photoId,
          );
