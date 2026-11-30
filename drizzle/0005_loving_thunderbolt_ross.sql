CREATE TABLE `content_revisions` (
	`revision` text PRIMARY KEY NOT NULL,
	`applied_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `secret_gifts` (
	`user_id` integer PRIMARY KEY NOT NULL,
	`code` text DEFAULT '' NOT NULL,
	`discovered_at` text,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
