import type { GroceriesExceptionCode } from '@cocooning/couple-contract/groceries';
import { BaseException } from '@cocooning/shared-kernel/exceptions';

export class GroceriesException extends BaseException<GroceriesExceptionCode> {}
