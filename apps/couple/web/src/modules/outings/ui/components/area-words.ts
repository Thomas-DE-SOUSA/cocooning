import type { OutingAreaPresentation } from '@cocooning/couple-client-business-logic/outings';
import type { TFunction } from 'i18next';

// R10: « Paris 1er », « Paris 10e », « Autour de Paris », « France » or « Monde ».
export const areaWords = (
    t: TFunction,
    area: OutingAreaPresentation | null,
): string | null =>
    area === null
        ? null
        : t(`area.${area.display}`, { district: area.district });
