import { PlaceSearchPacer } from '../../../domain/ports/place-search-pacer';

// No real pause in the specs: each wait is counted.
export class FakePlaceSearchPacer extends PlaceSearchPacer {
    waits = 0;

    override wait(): Promise<void> {
        this.waits += 1;
        return Promise.resolve();
    }
}
