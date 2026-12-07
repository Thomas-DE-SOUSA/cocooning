import 'server-only';
import { OutingParamsRequestSchema } from '@cocooning/couple-contract/outings';
import { fail } from '@cocooning/shared-kernel/utils';
import type { OutingReading } from '../view-models/outing-page.view-model';
import { invalidInput } from './outing-commands.service';
import { outingsModule } from './outings-module.factory';

// Read by the page of a date with the session cookie of the request (decision 0036): the date and the labels.
export async function loadOuting(
    outingIdInput: string,
): Promise<OutingReading> {
    const outings = outingsModule();
    const params = OutingParamsRequestSchema.safeParse({
        outingId: outingIdInput,
    });
    const [outing, labels] = await Promise.all([
        params.success
            ? outings.getOuting.execute(params.data.outingId)
            : Promise.resolve(fail(invalidInput('Invalid outing id'))),
        outings.listOutingLabels.execute(),
    ]);
    return { outing, labels };
}
