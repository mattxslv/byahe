import { pgTable, serial, text, integer, boolean, timestamp, jsonb, index } from 'drizzle-orm/pg-core'

export const locations = pgTable('locations', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().unique(),
  slug: text('slug').notNull().unique(),
  city: text('city').notNull().default('Metro Manila'),
  aliases: jsonb('aliases').$type<string[]>().default([]),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (t) => ({
  nameIdx: index('locations_name_idx').on(t.name),
  slugIdx: index('locations_slug_idx').on(t.slug),
}))

export const routes = pgTable('routes', {
  id: serial('id').primaryKey(),
  fromLocationId: integer('from_location_id').references(() => locations.id).notNull(),
  toLocationId: integer('to_location_id').references(() => locations.id).notNull(),
  steps: jsonb('steps').$type<string[]>().notNull(),
  fareMin: integer('fare_min'),
  fareMax: integer('fare_max'),
  timeMinutes: integer('time_minutes'),
  difficulty: text('difficulty').$type<'easy' | 'moderate' | 'hard'>(),
  notes: text('notes'),
  sourceUrl: text('source_url'),
  verified: boolean('verified').default(false).notNull(),
  upvotes: integer('upvotes').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (t) => ({
  fromIdx: index('routes_from_idx').on(t.fromLocationId),
  toIdx: index('routes_to_idx').on(t.toLocationId),
  fromToIdx: index('routes_from_to_idx').on(t.fromLocationId, t.toLocationId),
}))

export const routeRequests = pgTable('route_requests', {
  id: serial('id').primaryKey(),
  fromText: text('from_text').notNull(),
  toText: text('to_text').notNull(),
  email: text('email'),
  notes: text('notes'),
  resolved: boolean('resolved').default(false).notNull(),
  resolvedRouteId: integer('resolved_route_id').references(() => routes.id),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const requestAnswers = pgTable('request_answers', {
  id: serial('id').primaryKey(),
  requestId: integer('request_id').references(() => routeRequests.id, { onDelete: 'cascade' }).notNull(),
  body: text('body').notNull(),
  authorName: text('author_name'),
  upvotes: integer('upvotes').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const comments = pgTable('comments', {
  id: serial('id').primaryKey(),
  routeId: integer('route_id').references(() => routes.id, { onDelete: 'cascade' }).notNull(),
  body: text('body').notNull(),
  authorName: text('author_name'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (t) => ({
  routeIdx: index('comments_route_idx').on(t.routeId),
}))
