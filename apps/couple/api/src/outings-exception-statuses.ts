import { HttpStatus } from '@nestjs/common';
import { OutingsExceptionCodeEnum as Codes } from '@cocooning/couple-contract/outings';
import type { ExceptionStatusTable } from '@cocooning/server-infrastructure/nest';

// The dates (decision 0069), spread into EXCEPTION_STATUSES; OUTING_DATA_CORRUPTED and OUTING_LABEL_DATA_CORRUPTED
// are left out and answer 500 (decision 0020).
export const OUTINGS_EXCEPTION_STATUSES: ExceptionStatusTable = {
    [Codes.OUTING_NOT_FOUND]: HttpStatus.NOT_FOUND,
    [Codes.OUTING_COUPLE_NOT_PAIRED]: HttpStatus.NOT_FOUND,
    [Codes.OUTING_RESERVED_TO_OWNER]: HttpStatus.FORBIDDEN,
    [Codes.OUTING_NAME_INVALID]: HttpStatus.UNPROCESSABLE_ENTITY,
    [Codes.OUTING_ADDRESS_INVALID]: HttpStatus.UNPROCESSABLE_ENTITY,
    [Codes.OUTING_FIXED_PRICE_INVALID]: HttpStatus.UNPROCESSABLE_ENTITY,
    [Codes.OUTING_CUISINE_INVALID]: HttpStatus.UNPROCESSABLE_ENTITY,
    [Codes.OUTING_CUISINE_NOT_ALLOWED]: HttpStatus.UNPROCESSABLE_ENTITY,
    [Codes.OUTING_LINK_INVALID]: HttpStatus.UNPROCESSABLE_ENTITY,
    [Codes.OUTING_NOTE_INVALID]: HttpStatus.UNPROCESSABLE_ENTITY,
    [Codes.OUTING_STATUS_INVALID]: HttpStatus.CONFLICT,
    [Codes.OUTING_VERSION_CONFLICT]: HttpStatus.CONFLICT,
    [Codes.OUTING_MEMORY_NOT_FOUND]: HttpStatus.NOT_FOUND,
    [Codes.OUTING_MEMORY_DAY_INVALID]: HttpStatus.UNPROCESSABLE_ENTITY,
    [Codes.OUTING_MEMORY_NOTE_INVALID]: HttpStatus.UNPROCESSABLE_ENTITY,
    [Codes.OUTING_LABEL_NOT_FOUND]: HttpStatus.NOT_FOUND,
    [Codes.OUTING_LABEL_NAME_INVALID]: HttpStatus.UNPROCESSABLE_ENTITY,
    [Codes.OUTING_LABEL_LIMIT_REACHED]: HttpStatus.CONFLICT,
    [Codes.OUTING_LABEL_UNDELETABLE]: HttpStatus.CONFLICT,
    [Codes.OUTING_LABEL_IN_USE]: HttpStatus.CONFLICT,
    [Codes.OUTING_LABEL_VERSION_CONFLICT]: HttpStatus.CONFLICT,
    [Codes.OUTING_PLACE_SEARCH_UNAVAILABLE]: HttpStatus.SERVICE_UNAVAILABLE,
};
