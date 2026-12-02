-- Decision 0061: the photo of a wish, its file kept by the file storage under <couple_id>/wish-photos/<photo_id>.
-- AlterTable
ALTER TABLE "wishlist_wish" ADD COLUMN     "photo_content_type" VARCHAR(20),
ADD COLUMN     "photo_id" UUID;
