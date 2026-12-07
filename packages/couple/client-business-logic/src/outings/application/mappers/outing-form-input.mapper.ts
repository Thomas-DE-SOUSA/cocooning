import type { OutingResponse } from '@cocooning/couple-contract/outings';
import { toEuroText } from '../../../shared/euro-price';
import type { OutingFormInput } from '../schemas/outing-form.zod';
import type { OutingMemoryFormInput } from '../schemas/outing-memory-form.zod';

type OutingMemory = OutingResponse['memories'][number];

const textOf = (value: string | null): string => value ?? '';

// R3: a date written back in its form for an edit; its country stays, to keep its area.
export const toOutingFormInput = (outing: OutingResponse): OutingFormInput => ({
    labelId: outing.labelId,
    name: outing.name,
    address: textOf(outing.address),
    countryCode: outing.countryCode,
    latitude: outing.latitude,
    longitude: outing.longitude,
    priceRange: outing.priceRange,
    fixedPrice: toEuroText(outing.fixedPriceCents),
    cuisine: textOf(outing.cuisine),
    link: textOf(outing.link),
    note: textOf(outing.note),
    visibility: outing.visibility,
});

// R12: a memory written back in its form to correct it.
export const toOutingMemoryFormInput = (
    memory: OutingMemory,
): OutingMemoryFormInput => ({ day: memory.day, note: textOf(memory.note) });
