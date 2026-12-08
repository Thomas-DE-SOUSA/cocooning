import {
    AROUND_ME_REFUSED,
    type AroundMeState,
    AroundMeStatusEnum,
    toAroundMeState,
} from '@cocooning/couple-client-business-logic/outings';
import { AROUND_ME_POSITION_OPTIONS } from '../../data/around-me-settings';
import { PhonePositionGateway } from '../ports/phone-position.gateway';

const UNAVAILABLE: AroundMeState = { status: AroundMeStatusEnum.UNAVAILABLE };

const answerOf = (error: GeolocationPositionError): AroundMeState =>
    error.code === error.PERMISSION_DENIED ? AROUND_ME_REFUSED : UNAVAILABLE;

// R17: the position goes straight from the browser to the screen state; it is neither logged, stored nor sent.
// Read lazily, never at import: the server renders the containers without navigator.
export class BrowserPhonePositionGateway extends PhonePositionGateway {
    override locate(): Promise<AroundMeState> {
        if (!('geolocation' in navigator)) return Promise.resolve(UNAVAILABLE);
        return new Promise((resolve) => {
            navigator.geolocation.getCurrentPosition(
                ({ coords }) =>
                    resolve(toAroundMeState(coords.latitude, coords.longitude)),
                (error) => resolve(answerOf(error)),
                AROUND_ME_POSITION_OPTIONS,
            );
        });
    }
}
