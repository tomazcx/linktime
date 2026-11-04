CREATE TABLE "login_attempt" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"ip_hash" text NOT NULL,
	"email" text NOT NULL,
	"success" boolean NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "login_attempt_ip_hash_created_at_index" ON "login_attempt" USING btree ("ip_hash","created_at");--> statement-breakpoint
CREATE INDEX "login_attempt_email_created_at_index" ON "login_attempt" USING btree ("email","created_at");