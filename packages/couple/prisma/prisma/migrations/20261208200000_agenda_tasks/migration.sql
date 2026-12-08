-- R15 to R21 of agenda (decisions 0075, 0076): the tasks that fall every N days and their completions; no data to migrate.
-- CreateTable
CREATE TABLE "agenda_task_completion" (
    "couple_id" UUID NOT NULL,
    "task_id" UUID NOT NULL,
    "scheduled_on" DATE NOT NULL,
    "done_on" DATE NOT NULL,
    "done_by" UUID NOT NULL,
    "recorded_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "agenda_task_completion_pkey" PRIMARY KEY ("couple_id","task_id","scheduled_on")
);

-- CreateTable
CREATE TABLE "agenda_task" (
    "id" UUID NOT NULL,
    "couple_id" UUID NOT NULL,
    "owner_id" UUID NOT NULL,
    "title" VARCHAR(120) NOT NULL,
    "audience" VARCHAR(20) NOT NULL,
    "visibility" VARCHAR(20) NOT NULL,
    "interval_days" SMALLINT NOT NULL,
    "anchor_on" DATE NOT NULL,
    "ends_on" DATE,
    "reminder_at" VARCHAR(5),
    "last_reminded_on" DATE,
    "version" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "agenda_task_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "agenda_task_couple_id_created_at_idx" ON "agenda_task"("couple_id", "created_at");

-- AddForeignKey
ALTER TABLE "agenda_task_completion" ADD CONSTRAINT "agenda_task_completion_task_id_fkey" FOREIGN KEY ("task_id") REFERENCES "agenda_task"("id") ON DELETE CASCADE ON UPDATE CASCADE;
