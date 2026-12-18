CREATE TABLE "member_records" (
	"id" serial PRIMARY KEY NOT NULL,
	"member_id" integer NOT NULL,
	"kind" varchar(50) NOT NULL,
	"amount" numeric(14, 2),
	"times_delta" integer,
	"times_after" integer,
	"note" varchar(200),
	"occurred_on" date NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
