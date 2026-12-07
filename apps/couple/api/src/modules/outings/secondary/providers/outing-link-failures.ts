import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { OutingsException } from '@cocooning/couple-server-business-logic/outings';
import type { WebReadingFailures } from '../../../../web-reading';

// Decision 0069: the refusals of « Remplir » and of the image it found, in the words of the dates.
export const OUTING_LINK_FAILURES: WebReadingFailures = {
    forbidden: () =>
        new OutingsException({
            code: OutingsExceptionCodeEnum.OUTING_LINK_FORBIDDEN,
            message: 'The address may not be read',
        }),
    unreadable: () =>
        new OutingsException({
            code: OutingsExceptionCodeEnum.OUTING_LINK_UNREADABLE,
            message: 'The address could not be read',
        }),
    tooLarge: (maxBytes) =>
        new OutingsException({
            code: OutingsExceptionCodeEnum.OUTING_PHOTO_TOO_LARGE,
            message: 'Outing photo too large',
            context: { max: maxBytes },
        }),
};
