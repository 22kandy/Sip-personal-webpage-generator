import { pgTable, uuid, jsonb, text, timestamp, unique } from 'drizzle-orm/pg-core';

// Note: user_id references auth.users table managed by Supabase
// Foreign key constraints to auth schema are typically handled via Supabase dashboard or SQL
export const profiles = pgTable('profiles', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().unique(), // References auth.users (managed by Supabase)
  data: jsonb('data').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const publishedProfiles = pgTable('published_profiles', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull(), // References auth.users (managed by Supabase)
  profileData: jsonb('profile_data').notNull(),
  url: text('url').notNull().unique(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

