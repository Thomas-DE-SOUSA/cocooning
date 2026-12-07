import {
    DeleteOutingUseCase,
    GetOutingMemoryPhotoFileUseCase,
    GetOutingPhotoFileUseCase,
    RemoveOutingMemoryPhotoUseCase,
    RemoveOutingPhotoUseCase,
    SetOutingMemoryPhotoUseCase,
    SetOutingPhotoUseCase,
} from '@cocooning/couple-server-business-logic/outings';
import { outingsUseCase } from './outings-use-case.factory';

const photoChange = <T>(
    token: new (
        ...args: ConstructorParameters<typeof SetOutingPhotoUseCase>
    ) => T,
) =>
    outingsUseCase(
        token,
        (d) =>
            new token(
                d.repository,
                d.preconditions,
                d.photoFiles,
                d.clock,
                d.publishing,
            ),
    );

// The photos of a date and of its memories, and the deletion of a date with their files (decision 0069).
export const PHOTO_USE_CASES = [
    photoChange(DeleteOutingUseCase),
    photoChange(SetOutingPhotoUseCase),
    photoChange(RemoveOutingPhotoUseCase),
    photoChange(SetOutingMemoryPhotoUseCase),
    photoChange(RemoveOutingMemoryPhotoUseCase),
    outingsUseCase(
        GetOutingPhotoFileUseCase,
        (d) => new GetOutingPhotoFileUseCase(d.preconditions, d.photoFiles),
    ),
    outingsUseCase(
        GetOutingMemoryPhotoFileUseCase,
        (d) =>
            new GetOutingMemoryPhotoFileUseCase(d.preconditions, d.photoFiles),
    ),
];
