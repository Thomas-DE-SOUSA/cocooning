'use server';

import type { OutingLabelFormInput } from '@cocooning/couple-client-business-logic/outings';
import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { OutingLabelResponse } from '@cocooning/couple-contract/outings';
import type { Result } from '@cocooning/shared-kernel/utils';
import { getServerTranslation } from '@/i18n/server';
import { OUTINGS_NAMESPACE } from '../data/outings-i18n-namespace';
import { editOutingLabel } from '../services/outing-label-commands.service';
import { outingsModule } from '../services/outings-module.factory';

// R7: a label renamed and recoloured for the couple.
export async function outingsLabelEditAction(
    outingLabelId: string,
    input: OutingLabelFormInput,
): Promise<Result<OutingLabelResponse, ApiError>> {
    return editOutingLabel(
        outingLabelId,
        input,
        await getServerTranslation(OUTINGS_NAMESPACE),
        outingsModule().editOutingLabel,
    );
}
