import {
  boolean,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  real,
  text,
  timestamp,
  uuid,
  vector,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// 1. Enums
export const userRoleEnum = pgEnum("user_role", [
  "user",
  "author",
  "editor",
  "admin",
]);

// 2. Tables
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  profileImg: text("profile_img").default("/default-profile.png"),
  bio: text("bio").default(""),
  role: userRoleEnum("role").default("user").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const categories = pgTable("categories", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull().unique(),
  totalArticles: integer("total_articles").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const genres = pgTable("genres", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull().unique(),
  totalArticles: integer("total_articles").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const topics = pgTable("topics", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull().unique(),
  totalArticles: integer("total_articles").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const series = pgTable("series", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  description: text("description"),
  coverImage: text("cover_image"),
  authorId: uuid("author_id")
    .references(() => users.id)
    .notNull(),
  isComplete: boolean("is_complete").default(false).notNull(),
  totalChapters: integer("total_chapters").default(0).notNull(),
  totalViews: integer("total_views").default(0).notNull(),
  totalLikes: integer("total_likes").default(0).notNull(),
  aiDescription: text("ai_description"),
  embedding: vector("embedding", { dimensions: 1536 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const articles = pgTable("articles", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  chapterTitle: text("chapter_title"),
  chapterIndex: integer("chapter_index"),
  markdownPath: text("markdown_path").notNull(),
  coverImage: text("cover_image").notNull(),
  authorId: uuid("author_id")
    .references(() => users.id)
    .notNull(),
  seriesId: uuid("series_id").references(() => series.id),
  isSeriesChapter: boolean("is_series_chapter").default(false).notNull(),
  publicationDate: timestamp("publication_date").defaultNow().notNull(),
  likeCount: integer("like_count").default(0).notNull(),
  aiDescription: text("ai_description"),
  embedding: vector("embedding", { dimensions: 1536 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 3. Junction Tables for Many-to-Many Relationships
export const articlesToCategories = pgTable(
  "articles_to_categories",
  {
    articleId: uuid("article_id")
      .references(() => articles.id)
      .notNull(),
    categoryId: uuid("category_id")
      .references(() => categories.id)
      .notNull(),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.articleId, t.categoryId] }),
  }),
);

export const articlesToGenres = pgTable(
  "articles_to_genres",
  {
    articleId: uuid("article_id")
      .references(() => articles.id)
      .notNull(),
    genreId: uuid("genre_id")
      .references(() => genres.id)
      .notNull(),
    relevance: integer("relevance").default(0).notNull(),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.articleId, t.genreId] }),
  }),
);

export const articlesToTopics = pgTable(
  "articles_to_topics",
  {
    articleId: uuid("article_id")
      .references(() => articles.id)
      .notNull(),
    topicId: uuid("topic_id")
      .references(() => topics.id)
      .notNull(),
    relevance: integer("relevance").default(0).notNull(),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.articleId, t.topicId] }),
  }),
);

export const comments = pgTable("comments", {
  id: uuid("id").primaryKey().defaultRandom(),
  articleId: uuid("article_id")
    .references(() => articles.id)
    .notNull(),
  userId: uuid("user_id")
    .references(() => users.id)
    .notNull(),
  content: text("content").notNull(),
  parentId: uuid("parent_id").references(() => comments.id), // Recursive for threading
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// 4. Relations Definitions (Drizzle Magic)
export const usersRelations = relations(users, ({ many }) => ({
  articles: many(articles),
  series: many(series),
  comments: many(comments),
}));

export const articlesRelations = relations(articles, ({ one, many }) => ({
  author: one(users, {
    fields: [articles.authorId],
    references: [users.id],
  }),
  series: one(series, {
    fields: [articles.seriesId],
    references: [series.id],
  }),
  categories: many(articlesToCategories),
  genres: many(articlesToGenres),
  topics: many(articlesToTopics),
  comments: many(comments),
}));

export const articlesToGenresRelations = relations(articlesToGenres, ({ one }) => ({
  article: one(articles, {
    fields: [articlesToGenres.articleId],
    references: [articles.id],
  }),
  genre: one(genres, {
    fields: [articlesToGenres.genreId],
    references: [genres.id],
  }),
}));

// (Other relations for topics and categories follow the same pattern)
