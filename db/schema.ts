import {
  integer,
  sqliteTable,
  text,
  uniqueIndex,
  primaryKey,
} from "drizzle-orm/sqlite-core";
export const users = sqliteTable(
  "users",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    username: text("username").notNull(),
    displayName: text("display_name").notNull(),
    passwordHash: text("password_hash").notNull(),
    role: text("role", { enum: ["admin", "user"] })
      .notNull()
      .default("user"),
    active: integer("active", { mode: "boolean" }).notNull().default(true),
    createdAt: text("created_at").notNull(),
    playlistUrl: text("playlist_url").notNull().default(""),
  },
  (t) => [uniqueIndex("idx_users_username").on(t.username)],
);
export const doors = sqliteTable(
  "doors",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    day: integer("day").notNull(),
    title: text("title").notNull().default("Una sorpresa para ti"),
    message: text("message")
      .notNull()
      .default("Este rincón está esperando su historia."),
    question: text("question").notNull().default(""),
    accent: text("accent").notNull().default("ruby"),
    mediaType: text("media_type").notNull().default("none"),
    mediaUrl: text("media_url").notNull().default(""),
    linkUrl: text("link_url").notNull().default(""),
    updatedAt: text("updated_at").notNull(),
  },
  (t) => [uniqueIndex("idx_doors_user_day").on(t.userId, t.day)],
);
export const sessions = sqliteTable("sessions", {
  tokenHash: text("token_hash").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expiresAt: text("expires_at").notNull(),
});
export const doorOpenings = sqliteTable(
  "door_openings",
  {
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    day: integer("day").notNull(),
    firstOpenedAt: text("first_opened_at").notNull(),
    lastOpenedAt: text("last_opened_at").notNull(),
    openCount: integer("open_count").notNull().default(1),
  },
  (t) => [primaryKey({ columns: [t.userId, t.day] })],
);
export const challengeProgress = sqliteTable("challenge_progress", {
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  day: integer("day").notNull(),
  version: text("version").notNull(),
  solvedAt: text("solved_at").notNull(),
}, (t) => [primaryKey({ columns: [t.userId, t.day, t.version] })]);
export const secretGifts = sqliteTable("secret_gifts", {
  userId: integer("user_id").primaryKey().references(() => users.id, { onDelete: "cascade" }),
  code: text("code").notNull().default(""),
  discoveredAt: text("discovered_at"),
  updatedAt: text("updated_at").notNull(),
});
export const contentRevisions = sqliteTable("content_revisions", {
  revision: text("revision").primaryKey(),
  appliedAt: text("applied_at").notNull(),
});
