# 🎬 CineMind

A full-stack MERN application for mood-based movie discovery, powered by TMDB.

## Tech Stack

- **Frontend**: React (Vite) + TailwindCSS + React Router + Axios
- **Backend**: Express.js + MongoDB (Mongoose) + JWT Auth
- **API**: TMDB (The Movie Database)

## Project Structure

```
CineMind/
├── client/          # React frontend (Vite)
│   └── src/
│       ├── components/   # Navbar, MovieCard, MovieGrid, etc.
│       ├── context/      # AuthContext (JWT management)
│       ├── pages/        # Home, MovieDetails, Search, Watchlist, Login, Signup
│       ├── services/     # Axios API client
│       └── utils/        # Helpers, mood config
└── server/          # Express backend
    ├── config/           # MongoDB connection
    ├── controllers/      # Auth, Movie, Watchlist logic
    ├── middleware/        # JWT auth middleware
    ├── models/           # User, Watchlist Mongoose schemas
    └── routes/           # API route definitions
```

## Setup Instructions

### 1. Get a TMDB API Key
- Go to [https://www.themoviedb.org/settings/api](https://www.themoviedb.org/settings/api)
- Create a free account and request an API key

### 2. Server Setup
```bash
cd server
# Edit .env and add your keys:
#   TMDB_API_KEY=your_actual_key
#   MONGO_URI=your_mongodb_uri (or use local MongoDB)
#   JWT_SECRET=any_long_random_string
npm run dev
```

### 3. Client Setup
```bash
cd client
npm run dev
```

### 4. Access the App
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/signup` | No | Register new user |
| POST | `/api/auth/login` | No | Login user |
| GET | `/api/auth/me` | Yes | Get current user |
| GET | `/api/movies/trending` | No | Trending movies |
| GET | `/api/movies/mood/:mood` | No | Mood-based movies |
| GET | `/api/movies/search?query=` | No | Search movies |
| GET | `/api/movies/:id` | No | Movie details |
| GET | `/api/watchlist` | Yes | Get user watchlist |
| POST | `/api/watchlist` | Yes | Add to watchlist |
| DELETE | `/api/watchlist/:movieId` | Yes | Remove from watchlist |
| PATCH | `/api/watchlist/:movieId/toggle` | Yes | Toggle watched status |

## Available Moods
`happy` · `sad` · `excited` · `scared` · `relaxed` · `romantic` · `adventurous` · `nostalgic`
