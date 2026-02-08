# Bog Blog API

A production-ready REST API for a blog platform, built with Node.js, Express, MongoDB, and TypeScript.

## Features
- **Authentication**: JWT-based auth with secure password hashing.
- **Post Management**: CRUD operations for blog posts.
- **Advanced Filtering**: Filter posts by status, author, and tags. Search by title and content.
- **Role-Based Access**:
  - Validated users can create posts.
  - Authors can only edit/delete their own posts.
  - Public users can only see published posts.
- **Pagination**: Efficient data retrieval with pagination support.

## Tech Stack
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (Mongoose ODM)
- **Language**: TypeScript
- **Validation**: Zod
- **Security**: Helmet, CORS, Bcryptjs

## Setup Instructions

1.  **Clone the repository**
    ```bash
    git clone https://github.com/hibee-code/Bog_API.git
    cd Bog_API
    ```

2.  **Install dependencies**
    ```bash
    npm install
    ```

3.  **Environment Configuration**
    Copy `.env.example` to `.env` and update the values:
    ```bash
    cp .env.example .env
    ```
    Required variables:
    - `MONGODB_URI`: Your MongoDB connection string.
    - `JWT_SECRET`: Secret key for signing tokens.
    - `PORT`: Server port (default: 5000).

4.  **Run Locally**
    Development mode (with hot reload):
    ```bash
    npm run dev
    ```
    Production build:
    ```bash
    npm run build
    npm start
    ```

    Seed Data & Test Endpoints:
    ```bash
    npm run seed
    ```

## API Documentation

### Authentication

#### Register a new user
- **POST** `/api/auth/register`
- **Body**:
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }
  ```
- **Response**: `201 Created` with User object and Token.

#### Login
- **POST** `/api/auth/login`
- **Body**:
  ```json
  {
    "email": "john@example.com",
    "password": "password123"
  }
  ```
- **Response**: `200 OK` with User object and Token.

### Posts

#### Create a Post (Auth Required)
- **POST** `/api/posts`
- **Headers**: `Authorization: Bearer <token>`
- **Body**:
  ```json
  {
    "title": "My First Blog Post",
    "content": "This is the content...",
    "tags": ["tech", "nodejs"],
    "status": "published"
  }
  ```

#### Get All Posts
- **GET** `/api/posts`
- **Query Params**:
  - `page`: Page number (default 1)
  - `limit`: Posts per page (default 10)
  - `search`: Search term for title/content
  - `tag`: Filter by tag
  - `author`: Filter by author ID
  - `status`: 'draft' | 'published' (Auth required to see drafts)

#### Get Single Post by Slug
- **GET** `/api/posts/:slug`

#### Update Post (Author Only)
- **PUT** `/api/posts/:id`
- **Headers**: `Authorization: Bearer <token>`
- **Body**: Fields to update.

#### Delete Post (Author Only - Soft Delete)
- **DELETE** `/api/posts/:id`
- **Headers**: `Authorization: Bearer <token>`

## Error Handling
The API returns standard HTTP status codes and a consistent error structure:
```json
{
  "message": "Error description",
  "stack": "Stack trace (dev mode only)"
}
```
