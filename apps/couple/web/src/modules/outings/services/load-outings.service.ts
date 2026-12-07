import 'server-only';
import type { OutingsModule } from '@cocooning/couple-client-infrastructure/shared';
import type { OutingsReading } from '../view-models/outings-screen.view-model';
import { outingsModule } from './outings-module.factory';

type LabelsReading = OutingsReading['labels'];

// R7: a couple without labels gets the five starter ones; the API is idempotent, a second call changes nothing.
async function readLabels(outings: OutingsModule): Promise<LabelsReading> {
    const labels = await outings.listOutingLabels.execute();
    if (!labels.success || labels.value.items.length > 0) return labels;
    return outings.createStarterOutingLabels.execute();
}

// Read by the Dates tab with the session cookie of the request (decision 0036): the dates to do, the memories and the
// labels, whatever the view, since a label in use counts the dates of every list (R8).
export async function loadOutings(): Promise<OutingsReading> {
    const outings = outingsModule();
    const [planned, memories, labels] = await Promise.all([
        outings.listPlannedOutings.execute(),
        outings.listOutingMemories.execute(),
        readLabels(outings),
    ]);
    return { planned, memories, labels };
}
