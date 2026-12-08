import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import {
    type OutingVisibility,
    OutingVisibilityEnum,
} from '@cocooning/couple-shared-kernel/enums';
import { OutingsException } from '../exceptions/outings.exception';

// R13: a private date done stays mine or becomes ours, as asked; a shared date done stays shared.
export const doneOutingVisibility = (
    current: OutingVisibility,
    requested: OutingVisibility,
): OutingVisibility => {
    const sharedMadePrivate =
        current === OutingVisibilityEnum.SHARED &&
        requested === OutingVisibilityEnum.PRIVATE;
    if (!sharedMadePrivate) return requested;
    throw new OutingsException({
        code: OutingsExceptionCodeEnum.OUTING_DONE_PRIVATE_NOT_ALLOWED,
        message: 'A shared outing cannot become private when done',
    });
};
