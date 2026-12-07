-- Decision 0069: the position of a date found among the places of OpenStreetMap, for the map of a later lot.
-- AlterTable
ALTER TABLE "outing" ADD COLUMN     "latitude" DOUBLE PRECISION,
ADD COLUMN     "longitude" DOUBLE PRECISION;
