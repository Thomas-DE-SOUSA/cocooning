import {
    type OutingLocationOutcome,
    OutingLocationOutcomeEnum,
} from '../../domain/enums/outing-location-outcome.enum';
import type { Outing } from '../../domain/models/outing.aggregate';
import type { OutingRepository } from '../../domain/ports/outing.repository';
import type { PlaceSearchPacer } from '../../domain/ports/place-search-pacer';
import type { OutingPositionLookupService } from './outing-position-lookup.service';

// Counts only: never a name nor an address (core.md rule 33).
export type OutingsLocationReport = {
    readonly found: number;
    readonly notFound: number;
    readonly failed: number;
};

const countOf = (
    outcomes: ReadonlyArray<OutingLocationOutcome>,
    expected: OutingLocationOutcome,
): number => outcomes.filter((outcome) => outcome === expected).length;

// Decision 0071: the operating command looks up the dates one at a time, each saved under its own coupleId.
export class UnlocatedOutingsService {
    constructor(
        private readonly outingRepository: OutingRepository,
        private readonly outingPositionLookupService: OutingPositionLookupService,
        private readonly placeSearchPacer: PlaceSearchPacer,
    ) {}

    // The one exception to core.md rule 9: the public Photon wants one request at a time, paced, never a batch.
    async locateEach(
        outings: ReadonlyArray<Outing>,
    ): Promise<OutingsLocationReport> {
        const outcomes = await outings.reduce<
            Promise<ReadonlyArray<OutingLocationOutcome>>
        >(async (previous, outing, index) => {
            const done = await previous;
            if (index > 0) await this.placeSearchPacer.wait();
            return [...done, await this.locateOne(outing)];
        }, Promise.resolve([]));
        return {
            found: countOf(outcomes, OutingLocationOutcomeEnum.LOCATED),
            notFound: countOf(outcomes, OutingLocationOutcomeEnum.NOT_FOUND),
            failed: countOf(outcomes, OutingLocationOutcomeEnum.FAILED),
        };
    }

    private async locateOne(outing: Outing): Promise<OutingLocationOutcome> {
        const outcome = await this.outingPositionLookupService.locate(outing);
        if (outcome === OutingLocationOutcomeEnum.LOCATED)
            await this.outingRepository.save(outing);
        return outcome;
    }
}
