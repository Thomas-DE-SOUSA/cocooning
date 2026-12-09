import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import {
    type GroceryLiveEvent,
    GroceryLiveEventSchema,
} from '@cocooning/couple-contract/groceries';
import { fail, ok, type Result } from '@cocooning/shared-kernel/utils';

const UNREADABLE: ApiError = {
    code: ApiErrorCodeEnum.INVALID_RESPONSE,
    message: 'Grocery live event does not match its contract',
    backendCode: null,
};

const readJson = (data: string): Result<unknown, ApiError> => {
    try {
        return ok(JSON.parse(data) as unknown);
    } catch {
        return fail(UNREADABLE);
    }
};

// R10: the data of one message of the live stream, checked by its contract; the EventSource adapter of the web app
// hands only a read event to the screen.
export function parseGroceryLiveEvent(
    data: string,
): Result<GroceryLiveEvent, ApiError> {
    const json = readJson(data);
    if (!json.success) return json;
    const parsed = GroceryLiveEventSchema.safeParse(json.value);
    return parsed.success ? ok(parsed.data) : fail(UNREADABLE);
}
