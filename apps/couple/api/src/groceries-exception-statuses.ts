import { HttpStatus } from '@nestjs/common';
import { GroceriesExceptionCodeEnum as Codes } from '@cocooning/couple-contract/groceries';
import type { ExceptionStatusTable } from '@cocooning/server-infrastructure/nest';

// The groceries (decision 0078), spread into EXCEPTION_STATUSES; like the labels of the dates, a limit, a name taken
// and an aisle still in use answer 409 (OUTING_LABEL_IN_USE), an input that breaks a rule 422.
export const GROCERIES_EXCEPTION_STATUSES: ExceptionStatusTable = {
    [Codes.GROCERY_COUPLE_NOT_PAIRED]: HttpStatus.NOT_FOUND,
    [Codes.GROCERY_AISLE_NOT_FOUND]: HttpStatus.NOT_FOUND,
    [Codes.GROCERY_AISLE_NAME_INVALID]: HttpStatus.UNPROCESSABLE_ENTITY,
    [Codes.GROCERY_AISLE_LIMIT_REACHED]: HttpStatus.CONFLICT,
    [Codes.GROCERY_AISLE_NOT_EMPTY]: HttpStatus.CONFLICT,
    [Codes.GROCERY_AISLE_ORDER_INVALID]: HttpStatus.UNPROCESSABLE_ENTITY,
    [Codes.GROCERY_AISLE_VERSION_CONFLICT]: HttpStatus.CONFLICT,
    [Codes.GROCERY_PRODUCT_NOT_FOUND]: HttpStatus.NOT_FOUND,
    [Codes.GROCERY_PRODUCT_NAME_INVALID]: HttpStatus.UNPROCESSABLE_ENTITY,
    [Codes.GROCERY_PRODUCT_NAME_TAKEN]: HttpStatus.CONFLICT,
    [Codes.GROCERY_PRODUCT_LIMIT_REACHED]: HttpStatus.CONFLICT,
    [Codes.GROCERY_PRODUCT_VERSION_CONFLICT]: HttpStatus.CONFLICT,
};
