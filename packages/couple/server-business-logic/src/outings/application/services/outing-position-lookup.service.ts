import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import type { Logger } from '@cocooning/shared-kernel/ports';
import {
    type OutingLocationOutcome,
    OutingLocationOutcomeEnum,
} from '../../domain/enums/outing-location-outcome.enum';
import { OutingsException } from '../../domain/exceptions/outings.exception';
import type { Outing } from '../../domain/models/outing.aggregate';
import type { PlaceSearch } from '../../domain/ports/place-search';
import {
    isLatitude,
    isLongitude,
} from '../../domain/value-objects/coordinates';
import type { PlaceLocation } from '../../domain/value-objects/place-location';

const isUsable = (location: PlaceLocation | null): location is PlaceLocation =>
    location !== null &&
    isLatitude(location.latitude) &&
    isLongitude(location.longitude);

const isUnavailable = (error: unknown): boolean =>
    error instanceof OutingsException &&
    error.code === OutingsExceptionCodeEnum.OUTING_PLACE_SEARCH_UNAVAILABLE;

// R15, decision 0071: a date with an address and no position asks the place search once, before it is saved, outside
// any transaction. Photon down, too slow or finding nothing never refuses the save: the date stays without position.
// Logged by the date's id alone, never its address (core.md rule 33).
export class OutingPositionLookupService {
    constructor(
        private readonly placeSearch: PlaceSearch,
        private readonly logger: Logger,
    ) {}

    async locate(outing: Outing): Promise<OutingLocationOutcome> {
        const { id, address, latitude } = outing.toSnapshot();
        if (address === null || latitude !== null)
            return OutingLocationOutcomeEnum.NOT_NEEDED;
        try {
            const location = await this.placeSearch.locate(address);
            if (!isUsable(location)) return OutingLocationOutcomeEnum.NOT_FOUND;
            outing.locate(location);
            return OutingLocationOutcomeEnum.LOCATED;
        } catch (error) {
            if (!isUnavailable(error)) throw error;
            this.logger.warn('Outing position lookup failed', { outingId: id });
            return OutingLocationOutcomeEnum.FAILED;
        }
    }
}
