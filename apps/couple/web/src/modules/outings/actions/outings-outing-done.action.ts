'use server';

import type { OutingMemoryFormInput } from '@cocooning/couple-client-business-logic/outings';
import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { Result } from '@cocooning/shared-kernel/utils';
import { getServerTranslation } from '@/i18n/server';
import { OUTINGS_NAMESPACE } from '../data/outings-i18n-namespace';
import { markOutingDone } from '../services/outing-commands.service';
import { outingsModule } from '../services/outings-module.factory';

// R12, R13: « On l'a fait »; the id of the memory added comes back for its photo.
export async function outingsOutingDoneAction(
    outingId: string,
    input: OutingMemoryFormInput,
    knownMemoryIds: readonly string[],
): Promise<Result<string | null, ApiError>> {
    return markOutingDone(outingId, input, knownMemoryIds, {
        t: await getServerTranslation(OUTINGS_NAMESPACE),
        markOutingDone: outingsModule().markOutingDone,
    });
}
