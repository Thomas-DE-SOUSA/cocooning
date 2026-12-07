'use server';

import type { OutingFormInput } from '@cocooning/couple-client-business-logic/outings';
import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { OutingLabelKind } from '@cocooning/couple-shared-kernel/enums';
import type { Result } from '@cocooning/shared-kernel/utils';
import { getServerTranslation } from '@/i18n/server';
import { OUTINGS_NAMESPACE } from '../data/outings-i18n-namespace';
import { editOuting } from '../services/outing-sheet-commands.service';
import { outingsModule } from '../services/outings-module.factory';

// R1, R3 to R5: every detail of the date sent again.
export async function outingsOutingEditAction(
    outingId: string,
    input: OutingFormInput,
    labelKind: OutingLabelKind,
): Promise<Result<null, ApiError>> {
    return editOuting(outingId, input, labelKind, {
        t: await getServerTranslation(OUTINGS_NAMESPACE),
        editOuting: outingsModule().editOuting,
    });
}
