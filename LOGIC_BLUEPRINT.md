# Entropia Core Logic Blueprint

This document outlines the architectural and logical foundations of the Entropia project, providing a reference for building a more scalable and modern version.

## 1. Architectural Overview
- **Framework**: Next.js 15 (App Router).
- **Language**: TypeScript.
- **Primary Database**: MongoDB (Mongoose).
- **Secondary Storage**: Supabase (Markdown content), Cloudinary (Images).
- **AI Engine**: DeepSeek (Analysis & Reasoning), OpenAI (Embeddings).
- **UI/UX**: High interactivity via Framer Motion, Three.js, and custom hooks for immersive effects.

## 2. Data Models (Mongoose)

### **User**
- **Roles**: `user`, `author`, `editor`, `admin`.
- **Fields**: `username`, `email`, `profileImg`, `bio`, `likedPosts`, `role`.
- **Logic**: Helper methods for role verification (`hasRole`, `hasRoleOrHigher`, `isContentCreator`).

### **Article**
- **Core**: `title`, `markdownPath` (Supabase reference), `coverImage`, `publicationDate`.
- **Relationships**: `author` (User), `series` (optional Series), `categories` (Category IDs).
- **Complex Taxonomies**:
  - `genres`: Array of `{ id: Genre, relevance: number }`.
  - `topics`: Array of `{ id: Topic, relevance: number }`.
- **AI Meta**: `aiDescription`, `embedding` (vector for recommendations).
- **Stats**: `likeCount`, `comments` (reference to Comment thread).

### **Series**
- **Fields**: `title`, `description`, `coverImage`, `isComplete`.
- **Relationships**: `author`, `chapters` (ordered list of Article references).
- **Stats**: `totalViews`, `totalLikes`.

### **Taxonomies (Category, Genre, Topic)**
- Each model maintains its own counts (`totalArticles`) and cross-referenced counts (e.g., a `Category` knows how many articles it has per `Genre`).

### **Comments**
- **Structure**: Threaded comments associated with a specific post.
- **Fields**: `user`, `content`, `parentComment` (for replies), `createdAt`.

## 3. Core Workflows

### **Content Analysis & Tagging (AI-Driven)**
1.  **Trigger**: New article submission.
2.  **Input**: Title and Markdown content.
3.  **AI Analysis (DeepSeek)**:
    - Generates a ~25-word Netflix-style description.
    - Reorders user-selected genres/topics by relevance.
    - Suggests new genres/topics if enabled.
4.  **Embedding (OpenAI)**: Generates a vector embedding from the content for similarity matching.
5.  **Tag Normalization**: Tags are forced to lowercase, trimmed, and validated against rules (e.g., no hyphens).

### **Data Fetching Pattern**
- **API Routes**: Traditional `GET/POST/DELETE` endpoints in `app/api`.
- **Performance Optimization**: Use of manual lookup maps (e.g., `genreMap`, `topicMap`) instead of deep Mongoose `.populate()` to handle complex relationships more efficiently in some routes.

### **Interactive UI Logic**
- **Hooks**:
  - `useParticleSystems`: Mouse-reactive particles.
  - `useHackerTextEffect`: Scramble effect for titles.
  - `useParallax`: Scroll-based depth effects.
- **Contexts**: Heavy use of React Context for global state (Auth, Theme, Filter, UI state).

## 4. Scalability Bottlenecks to Address
1.  **Manual Tag Counting**: Currently, counts are updated manually or via recalculation scripts, which is prone to race conditions and inconsistency.
2.  **MongoDB Relational Queries**: Complex taxomony lookups are handled via manual maps, which becomes difficult to maintain as the schema grows.
3.  **Client-Side State Overload**: Multiple contexts for filtering and UI state can be replaced by more robust solutions like Zustand or TanStack Query.
4.  **Type Safety**: While TypeScript is used, the boundary between the database (Mongoose) and the frontend isn't fully type-safe compared to modern ORMs.
