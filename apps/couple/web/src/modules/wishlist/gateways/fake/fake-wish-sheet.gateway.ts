import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type {
    WishFormInput,
    WishLabelForm,
} from '@cocooning/couple-client-business-logic/wishlist';
import type { WishLinkPreviewResponse } from '@cocooning/couple-contract/wishlist';
import { fail, ok, type Result } from '@cocooning/shared-kernel/utils';
import type { WishLabelItem } from '../../view-models/wish-label.view-model';
import type { CreatedWish } from '../../view-models/wish-sheet.view-model';
import { WishSheetGateway } from '../ports/wish-sheet.gateway';

type Operation = Exclude<keyof WishSheetGateway, 'constructor'>;

export const A_CREATED_WISH_ID = '01936b2e-7c4a-7000-8000-0000000000d9';
export const A_CREATED_WISH_LABEL_ID = '01936b2e-7c4a-7000-8000-0000000000c9';

// Every write succeeds (a creation with A_CREATED_WISH_ID) unless a scenario refuses its operation; « Remplir » answers
// the preview a scenario gives, nothing found by default. Each call is logged by its operation and subject.
export class FakeWishSheetGateway extends WishSheetGateway {
    private readonly refusals = new Map<Operation, ApiError>();
    private readonly recordedCalls: string[] = [];
    private preview: WishLinkPreviewResponse = {
        title: null,
        imageUrl: null,
        priceCents: null,
    };

    get calls(): readonly string[] {
        return [...this.recordedCalls];
    }

    givenRefusal(operation: Operation, error: ApiError): void {
        this.refusals.set(operation, error);
    }

    givenPreview(preview: WishLinkPreviewResponse): void {
        this.preview = preview;
    }

    override create(form: WishFormInput) {
        return this.answer<CreatedWish>('create', form.title, {
            wishId: A_CREATED_WISH_ID,
        });
    }

    override edit(wishId: string, form: WishFormInput) {
        return this.answer('edit', `${wishId}:${form.title}`, null);
    }

    override uploadPhoto(wishId: string, photo: File) {
        return this.answer('uploadPhoto', `${wishId}:${photo.name}`, null);
    }

    override setPhotoFromLink(wishId: string, imageUrl: string) {
        return this.answer('setPhotoFromLink', `${wishId}:${imageUrl}`, null);
    }

    override removePhoto(wishId: string) {
        return this.answer('removePhoto', wishId, null);
    }

    override previewLink(url: string) {
        return this.answer('previewLink', url, this.preview);
    }

    override createLabel(form: WishLabelForm) {
        return this.answer<WishLabelItem>('createLabel', form.name, {
            wishLabelId: A_CREATED_WISH_LABEL_ID,
            ...form,
        });
    }

    private answer<T>(
        operation: Operation,
        subject: string,
        value: T,
    ): Promise<Result<T, ApiError>> {
        this.recordedCalls.push(`${operation}:${subject}`);
        const refusal = this.refusals.get(operation);
        return Promise.resolve(
            refusal === undefined ? ok(value) : fail(refusal),
        );
    }
}
