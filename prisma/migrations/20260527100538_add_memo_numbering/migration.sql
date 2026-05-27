-- AlterTable
ALTER TABLE "memos" ADD COLUMN     "memo_number" TEXT;

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "memo_counter" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "memo_prefix" TEXT;
