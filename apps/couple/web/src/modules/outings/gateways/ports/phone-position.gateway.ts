import type { AroundMeState } from '@cocooning/couple-client-business-logic/outings';

// R17: the position of this phone, read by the browser for « Autour de moi » and never sent anywhere. Never rejects:
// a refusal of the phone is REFUSED, any other failure UNAVAILABLE.
export abstract class PhonePositionGateway {
    abstract locate(): Promise<AroundMeState>;
}
