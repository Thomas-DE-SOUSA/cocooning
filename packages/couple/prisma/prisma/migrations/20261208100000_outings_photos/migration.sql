-- Decision 0069: the photo of a date and of a memory, their files kept by the file storage under
-- <couple_id>/outing-photos/<photo_id>.
-- AlterTable
ALTER TABLE "outing" ADD COLUMN     "photo_content_type" VARCHAR(20),
ADD COLUMN     "photo_id" UUID;

-- AlterTable
ALTER TABLE "outing_memory" ADD COLUMN     "photo_content_type" VARCHAR(20),
ADD COLUMN     "photo_id" UUID;
