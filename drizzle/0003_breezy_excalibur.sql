CREATE TABLE `challenge_progress` (
	`user_id` integer NOT NULL,
	`day` integer NOT NULL,
	`version` text NOT NULL,
	`solved_at` text NOT NULL,
	PRIMARY KEY(`user_id`, `day`, `version`),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
ALTER TABLE `users` ADD `playlist_url` text DEFAULT '' NOT NULL;