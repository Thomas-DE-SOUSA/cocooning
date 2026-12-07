import { Uuid } from '@cocooning/shared-kernel/domain';

// A new id at each photo of a date or a memory: the new file never overwrites the one the row still names.
// Read back as a plain string in the snapshot: the key is all it serves.
export class OutingPhotoId extends Uuid {
    static generate(): OutingPhotoId {
        return new OutingPhotoId(Uuid.generateValue());
    }
}
