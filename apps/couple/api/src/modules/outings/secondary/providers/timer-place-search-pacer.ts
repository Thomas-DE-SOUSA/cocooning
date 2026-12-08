import { setTimeout as sleep } from 'node:timers/promises';
import { Injectable } from '@nestjs/common';
import { PlaceSearchPacer } from '@cocooning/couple-server-business-logic/outings';

// The usage policy of the public Photon asks for no more than about one request a second; the same everywhere, so a
// constant rather than an environment variable (decision 0071).
export const PHOTON_PAUSE_MS = 1_100;

@Injectable()
export class TimerPlaceSearchPacer extends PlaceSearchPacer {
    override async wait(): Promise<void> {
        await sleep(PHOTON_PAUSE_MS);
    }
}
