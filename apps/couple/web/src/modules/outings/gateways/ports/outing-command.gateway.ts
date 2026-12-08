import type { OutingMemoryFormInput } from '@cocooning/couple-client-business-logic/outings';
import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { OutingVisibility } from '@cocooning/couple-shared-kernel/enums';
import type { Result } from '@cocooning/shared-kernel/utils';

type CommandResult = Promise<Result<null, ApiError>>;

// The commands of the page of a date (R12 to R14); the page is read again after each.
export abstract class OutingCommandGateway {
    abstract delete(outingId: string): CommandResult;
    abstract revisit(outingId: string): CommandResult;
    // R12: the id of the memory « On l'a fait » added, the one absent from knownMemoryIds, for its photo; R13: the
    // memory mine alone or ours.
    abstract markDone(
        outingId: string,
        form: OutingMemoryFormInput,
        visibility: OutingVisibility,
        knownMemoryIds: readonly string[],
    ): Promise<Result<string | null, ApiError>>;
    abstract uploadMemoryPhoto(
        outingId: string,
        outingMemoryId: string,
        photo: File,
    ): CommandResult;
}
