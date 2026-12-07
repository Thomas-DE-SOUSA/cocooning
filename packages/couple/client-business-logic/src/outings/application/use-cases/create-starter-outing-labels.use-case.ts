import type { OutingLabelListResponse } from '@cocooning/couple-contract/outings';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { OutingLabelsGateway } from '../../domain/ports/outing-labels.gateway';

// R7: Restaurant, Bar, Expo, Voyage and Balade for a couple that has no label yet, called by the screen when the list
// is empty; the API answers the labels of the couple either way, so a second call changes nothing.
export class CreateStarterOutingLabelsUseCase {
    constructor(private readonly outingLabelsGateway: OutingLabelsGateway) {}

    execute(): Promise<Result<OutingLabelListResponse, ApiError>> {
        return this.outingLabelsGateway.createStarter();
    }
}
