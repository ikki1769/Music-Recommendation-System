#  Music Recommendation System

A web-based music management and recommendation system built with **MongoDB**, **Express.js**, and **vanilla JavaScript**.
The application provides role-based access for managing artists, albums, tracks, playlists, and reviews.

---

## Project Overview

### Purpose

The Music Recommendation System is designed to manage a music catalog and user playlists, allowing administrators to control content and regular users to interact with music data.
The system demonstrates advanced NoSQL data modeling, RESTful API design, authentication, and aggregation queries using MongoDB.

---

## Key Features

* User authentication and authorization using **JWT**
* Role-based access control (**Admin / User**)
* Full CRUD operations for music entities
* Playlist management with embedded references
* Reviews and ratings system
* Numeric ID generation using MongoDB counters
* Aggregation-based analytics endpoints
* Secure backend with protected write operations
* Interactive web interface

---

## Tech Stack

* **Backend**: Node.js, Express.js
* **Database**: MongoDB Atlas
* **Frontend**: HTML, CSS, Vanilla JavaScript
* **Tools**: MongoDB Compass, Postman

---

## User Roles

1. **Guest**

   * View artists, albums, and tracks
2. **User**

   * Create and manage playlists
   * Add reviews and ratings
3. **Admin**

   * Create, update, and delete artists, albums, and tracks
   * Full system access

---

## System Architecture

### Frontend Layer

* HTML, CSS, JavaScript
* Fetch API for HTTP requests
* JWT stored in `localStorage`
* Dynamic UI updates based on user role

### Backend Layer

* Express.js REST API
* JWT authentication middleware
* Role-based authorization middleware
* Business logic and validation
* Centralized error handling

### Database Layer

* MongoDB (NoSQL)
* Referenced and embedded data models
* Counters collection for numeric IDs
* Aggregation pipelines for analytics
* Indexed fields for performance

---

## Database Design (Summary)

* **users** — authentication and roles
* **artists** — artist information
* **albums** — linked to artists (`artistId`)
* **tracks** — linked to albums (`albumId`)
* **playlists** — owned by users, embedded `trackIds[]`
* **reviews** — references `userId` and `trackId`
* **counters** — numeric ID generation

---

## API Overview

### Base URL

```
http://localhost:3000/api
```

### Authentication

Protected endpoints require a JWT token:

```
Authorization: Bearer <token>
```

Token is obtained via:

* `POST /api/auth/register`
* `POST /api/auth/login`

### Example Endpoints

* `GET /api/artists`
* `POST /api/artists` (admin only)
* `GET /api/tracks`
* `POST /api/playlists`
* `DELETE /api/playlists/:id`
* `GET /api/analytics/top-tracks` (aggregation)

---

## Aggregation & Optimization

* Multi-stage aggregation pipelines for statistics (e.g. top-rated tracks)
* `$lookup`, `$group`, `$avg`, `$count`
* Compound indexes for frequently queried fields
* Indexed references for efficient joins

---

## Setup & Run

```bash
npm install
npx nodemon server.js
```

Application runs at:

```
http://localhost:3000
```

---

## Security

* Password hashing with **bcrypt**
* JWT-based authentication
* Role-based authorization
* Protected write operations
* Environment variables stored in `.env`

---

## Project Defense Notes

* Demonstrates advanced MongoDB usage
* Implements RESTful backend with business logic
* Uses embedded and referenced data models
* Includes aggregation pipelines and indexes
* Fully functional frontend with API integration

---