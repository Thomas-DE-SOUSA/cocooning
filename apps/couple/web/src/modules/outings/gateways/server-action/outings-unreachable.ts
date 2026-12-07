import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import { OUTING_PHOTO_FORM_FIELD } from '@cocooning/couple-contract/outings';

export const OUTINGS_UNREACHABLE: ApiError = {
    code: ApiErrorCodeEnum.NETWORK_ERROR,
    message: 'Outings server action unreachable',
    backendCode: null,
};

// R3, R12: the photo travels in a FormData, within serverActions.bodySizeLimit of next.config.ts.
export const toOutingPhotoForm = (photo: File): FormData => {
    const form = new FormData();
    form.append(OUTING_PHOTO_FORM_FIELD, photo);
    return form;
};
