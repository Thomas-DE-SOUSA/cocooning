import type { OutingFormInput } from '@cocooning/couple-client-business-logic/outings';
import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { OutingLinkPreviewResponse } from '@cocooning/couple-contract/outings';
import type { OutingLabelKind } from '@cocooning/couple-shared-kernel/enums';
import type { Result } from '@cocooning/shared-kernel/utils';

type CommandResult = Promise<Result<null, ApiError>>;

// The writes of the date sheet (R1 to R6): the details first, then « Pour qui », then the photo. The kind of the label
// chosen says whether the cuisine is sent (R5).
export abstract class OutingSheetGateway {
    // The id of the new date, for its photo.
    abstract create(
        form: OutingFormInput,
        labelKind: OutingLabelKind,
    ): Promise<Result<string, ApiError>>;
    abstract edit(
        outingId: string,
        form: OutingFormInput,
        labelKind: OutingLabelKind,
    ): CommandResult;
    abstract share(outingId: string): CommandResult;
    abstract makePrivate(outingId: string): CommandResult;
    abstract uploadPhoto(outingId: string, photo: File): CommandResult;
    abstract setPhotoFromLink(
        outingId: string,
        imageUrl: string,
    ): CommandResult;
    abstract removePhoto(outingId: string): CommandResult;
    abstract previewLink(
        url: string,
    ): Promise<Result<OutingLinkPreviewResponse, ApiError>>;
}
