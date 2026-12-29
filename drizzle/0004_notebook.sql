CREATE TABLE "notebook_pages" (
	"student_id" uuid NOT NULL,
	"course_id" text NOT NULL,
	"workshop" text NOT NULL,
	"draft" text NOT NULL,
	"done" integer[] NOT NULL,
	"revision" integer NOT NULL,
	CONSTRAINT "notebook_pages_student_id_course_id_workshop_pk" PRIMARY KEY("student_id","course_id","workshop")
);
--> statement-breakpoint
ALTER TABLE "notebook_pages" ADD CONSTRAINT "notebook_pages_student_id_students_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."students"("id") ON DELETE cascade ON UPDATE no action;