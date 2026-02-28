import axios from 'axios';

const API = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
    headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request if available
API.interceptors.request.use((config) => {
    const token = localStorage.getItem('cinemind_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Global response error handler
API.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('cinemind_token');
            localStorage.removeItem('cinemind_user');
        }
        return Promise.reject(error);
    }
);

// ─── Auth ────────────────────────────────────────────────
export const authAPI = {
    signup: (data) => API.post('/auth/signup', data),
    login: (data) => API.post('/auth/login', data),
    getMe: () => API.get('/auth/me'),
};

// ─── Movies ──────────────────────────────────────────────
export const movieAPI = {
    getTrending: (timeWindow = 'week') => API.get(`/movies/trending?time_window=${timeWindow}`),
    getPopular: (page = 1) => API.get(`/movies/popular?page=${page}`),
    getTopRated: () => API.get('/movies/top-rated'),
    getHiddenGems: () => API.get('/movies/hidden-gems'),
    getShortWatches: () => API.get('/movies/short-watches'),
    getGenres: () => API.get('/movies/genres'),
    search: (query, page = 1) => API.get(`/movies/search?query=${encodeURIComponent(query)}&page=${page}`),
    getMoodMovies: (mood) => API.get(`/movies/mood/${mood}`),
    getDetails: (id) => API.get(`/movies/${id}`),
};

// ─── Watchlist ───────────────────────────────────────────
export const watchlistAPI = {
    getAll: () => API.get('/watchlist'),
    add: (movie) => API.post('/watchlist', movie),
    remove: (movieId) => API.delete(`/watchlist/${movieId}`),
    toggle: (movieId) => API.patch(`/watchlist/${movieId}/toggle`),
    check: (movieId) => API.get(`/watchlist/check/${movieId}`),
};

export default API;
