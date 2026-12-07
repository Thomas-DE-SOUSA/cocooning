import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import type { OutingStatus } from '@cocooning/couple-shared-kernel/enums';
import { OutingsException } from '../exceptions/outings.exception';

export class OutingAccessValidator {
    // R2: the partner sees a shared date, so the refusal may say why.
    static ensureOwner(ownerId: string, userId: string): void {
        if (ownerId === userId) return;
        throw new OutingsException({
            code: OutingsExceptionCodeEnum.OUTING_RESERVED_TO_OWNER,
            message: 'Reserved to the author of the outing',
        });
    }

    // R12 to R14: « On l'a fait » on a planned date, « On y retourne » on a done one.
    static ensureStatus(status: OutingStatus, expected: OutingStatus): void {
        if (status === expected) return;
        throw new OutingsException({
            code: OutingsExceptionCodeEnum.OUTING_STATUS_INVALID,
            message: 'The outing is not in the status this action needs',
        });
    }
}
