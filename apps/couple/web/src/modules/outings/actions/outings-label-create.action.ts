'use server';

import type { OutingLabelFormInput } from '@cocooning/couple-client-business-logic/outings';
import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { OutingLabelResponse } from '@cocooning/couple-contract/outings';
import type { Result } from '@cocooning/shared-kernel/utils';
import { getServerTranslation } from '@/i18n/server';
import { OUTINGS_NAMESPACE } from '../data/outings-i18n-namespace';
import { createOutingLabel } from '../services/outing-label-commands.service';
import { outingsModule } from '../services/outings-module.factory';

// R7: the new label comes back, so that the date sheet picks it at once.
export async function outingsLabelCreateAction(
    input: OutingLabelFormInput,
): Promise<Result<OutingLabelResponse, ApiError>> {
    return createOutingLabel(
        input,
        await getServerTranslation(OUTINGS_NAMESPACE),
        outingsModule().createOutingLabel,
    );
}
