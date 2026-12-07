import type { OutingsExceptionCode } from '@cocooning/couple-contract/outings';
import { BaseException } from '@cocooning/shared-kernel/exceptions';

export class OutingsException extends BaseException<OutingsExceptionCode> {}
