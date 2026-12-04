import { Uuid } from '@cocooning/shared-kernel/domain';

// A new id at each photo of a gift idea: the new file never overwrites the one the row still names.
// Read back as a plain string in the snapshot: the key is all it serves.
export class GiftIdeaPhotoId extends Uuid {
    static generate(): GiftIdeaPhotoId {
        return new GiftIdeaPhotoId(Uuid.generateValue());
    }
}
