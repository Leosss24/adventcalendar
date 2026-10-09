CREATE TABLE `door_openings` (
	`user_id` integer NOT NULL,
	`day` integer NOT NULL,
	`first_opened_at` text NOT NULL,
	`last_opened_at` text NOT NULL,
	`open_count` integer DEFAULT 1 NOT NULL,
	PRIMARY KEY(`user_id`, `day`),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
