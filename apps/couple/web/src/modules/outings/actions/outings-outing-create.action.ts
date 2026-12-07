'use server';

import type { OutingFormInput } from '@cocooning/couple-client-business-logic/outings';
import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { OutingLabelKind } from '@cocooning/couple-shared-kernel/enums';
import type { Result } from '@cocooning/shared-kernel/utils';
import { getServerTranslation } from '@/i18n/server';
import { OUTINGS_NAMESPACE } from '../data/outings-i18n-namespace';
import { createOuting } from '../services/outing-sheet-commands.service';
import { outingsModule } from '../services/outings-module.factory';
import type { CreatedOuting } from '../view-models/outing-sheet.view-model';

// R1, R3: a new date, ours or mine; its id comes back for its photo (R6).
export async function outingsOutingCreateAction(
    input: OutingFormInput,
    labelKind: OutingLabelKind,
): Promise<Result<CreatedOuting, ApiError>> {
    return createOuting(input, labelKind, {
        t: await getServerTranslation(OUTINGS_NAMESPACE),
        createOuting: outingsModule().createOuting,
    });
}
