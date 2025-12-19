# Fractured Runes Forum

Fractured Runes Forum is a simple web forum application created for the game **Fractured Runes**.
The project was developed as a Node.js web application using Express, EJS templates and MongoDB as the database.

The application allows users to create accounts, publish posts related to the game, browse and search content, and manage posts depending on user permissions.

---

## Project description

The goal of this project was to create a functional forum system with user authentication, post management and data filtering.
Guests can browse and search posts, while registered users can create and manage their own content.
Administrators have additional permissions to moderate posts.

---

## Functionalities

- User account system:
	- account registration
	- login and logout using sessions

- Two user roles:
	-  **User** – can create posts and edit or delete only their own posts
	-  **Admin** – can delete any post

- User role is not selectable during registration

To make a user an admin, the `role` field must be manually changed in MongoDB to `"admin"`

- Post management (CRUD):
	- creating posts
	- viewing post details
	- editing posts (author only)
	- deleting posts (author or admin)

- Dynamic routing using post IDs

- Search system using GET parameters:
	- search by keyword (title or content)
	- filter by category
	- filter by author username

- Sorting search results:
	- by date (newest / oldest)
	- by title (A–Z / Z–A)

- Input validation:
	- username and password rules
	- title and content length limits

- Custom error pages:
	- 404 – page not found
	- 500 – server error

---

## Installation and running the application

### Requirements

- Node.js
- Docker

### Running the database (MongoDB)

The application uses MongoDB as the database.
MongoDB is run inside a Docker container.

Create and start the MongoDB container (first run):

```bash
docker run -d --name mongo -p 27017:27017 mongo:6.0
```

If the container already exists and is stopped, start it using:

```bash
docker start mongo
```

### Installing dependencies

After cloning the repository, install all required Node.js packages:

```bash
npm  install
```

### Running the application

Start the Node.js server using

```bash
npm  start
```

The application will be available in the browser at:

```bash
http://localhost:3000
```

---

## Endpoints

### Authentication

- GET /accountAccess – login and registration page
- POST /register – create a new account
- POST /login – log in
- POST /logout – log out

### Posts

- GET / – home page (latest posts)
- GET /search – search, filter and sort posts (GET parameters)
- GET /createPost – create post page (authenticated users)
- POST /createPost – create a post
- GET /post/:id – view post details
- GET /post/:id/edit – edit post page (author only)
- POST /post/:id/edit – update post
- POST /post/:id/delete – delete post (author or admin)

### Technologies

- Node.js
- Express.js
- EJS (Embedded JavaScript templates)
- MongoDB
- bcrypt (password hashing)
- express-session (session management)
- Docker (MongoDB container)

---

## Authors

Jakub Marczak