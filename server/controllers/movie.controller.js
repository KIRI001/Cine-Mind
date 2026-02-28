import axios from 'axios';

const TMDB_BASE_URL = process.env.TMDB_BASE_URL || 'https://api.tmdb.org/3';
// Mood to TMDB genre/keyword mapping
const MOOD_MAP = {
    happy: { genres: [35, 10751, 16], keywords: 'feel-good,comedy,fun' },          // Comedy, Family, Animation
    sad: { genres: [18, 10749], keywords: 'emotional,heartbreaking,drama' },         // Drama, Romance
    excited: { genres: [28, 12, 878], keywords: 'action,adventure,thrilling' },      // Action, Adventure, Sci-Fi
    scared: { genres: [27, 53, 9648], keywords: 'horror,mystery,thriller' },         // Horror, Thriller, Mystery
    relaxed: { genres: [99, 36, 10402], keywords: 'nature,documentary,calm' },       // Documentary, History, Music
    romantic: { genres: [10749, 35], keywords: 'love,romance,relationship' },         // Romance, Comedy
    adventurous: { genres: [12, 28, 14], keywords: 'adventure,epic,quest' },          // Adventure, Action, Fantasy
    nostalgic: { genres: [36, 10402, 10749], keywords: 'classic,retro,nostalgic' },  // History, Music, Romance
};

const tmdbGet = async (endpoint, params = {}) => {
    const TMDB_API_KEY = process.env.TMDB_API_KEY?.trim();
    const finalUrl = `${TMDB_BASE_URL}${endpoint}`;
    const response = await axios.get(finalUrl, {
        params: {
            api_key: TMDB_API_KEY,
            language: 'en-US',
            ...params,
        },
    });
    return response.data;
};

// @desc  Get mood-based movie recommendations
// @route GET /api/movies/mood/:mood
export const getMoodMovies = async (req, res) => {
    try {
        const { mood } = req.params;
        const moodConfig = MOOD_MAP[mood.toLowerCase()];

        if (!moodConfig) {
            return res.status(400).json({
                success: false,
                message: `Invalid mood. Valid moods: ${Object.keys(MOOD_MAP).join(', ')}`,
            });
        }

        const data = await tmdbGet('/discover/movie', {
            with_genres: moodConfig.genres.join(','),
            sort_by: 'popularity.desc',
            'vote_count.gte': 100,
            page: Math.floor(Math.random() * 5) + 1,
        });

        res.json({
            success: true,
            mood,
            results: data.results,
            total_pages: data.total_pages,
            total_results: data.total_results,
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc  Get trending movies
// @route GET /api/movies/trending
export const getTrending = async (req, res) => {
    try {
        const { time_window = 'week' } = req.query;
        const data = await tmdbGet(`/trending/movie/${time_window}`);
        res.json({ success: true, results: data.results });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc  Get movie details by ID
// @route GET /api/movies/:id
export const getMovieDetails = async (req, res) => {
    try {
        const { id } = req.params;
        const [details, credits, videos, similar] = await Promise.all([
            tmdbGet(`/movie/${id}`, { append_to_response: 'videos,credits' }),
            tmdbGet(`/movie/${id}/credits`),
            tmdbGet(`/movie/${id}/videos`),
            tmdbGet(`/movie/${id}/similar`),
        ]);

        res.json({
            success: true,
            movie: details,
            credits: credits.cast?.slice(0, 12),
            videos: videos.results?.filter((v) => v.site === 'YouTube' && v.type === 'Trailer').slice(0, 3),
            similar: similar.results?.slice(0, 10),
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc  Search movies
// @route GET /api/movies/search
export const searchMovies = async (req, res) => {
    try {
        const { query, page = 1 } = req.query;
        if (!query) {
            return res.status(400).json({ success: false, message: 'Search query is required' });
        }

        const data = await tmdbGet('/search/movie', { query, page });
        res.json({
            success: true,
            results: data.results,
            total_pages: data.total_pages,
            total_results: data.total_results,
            page: data.page,
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc  Get popular movies
// @route GET /api/movies/popular
export const getPopular = async (req, res) => {
    try {
        const { page = 1 } = req.query;
        const data = await tmdbGet('/movie/popular', { page });
        res.json({ success: true, results: data.results, total_pages: data.total_pages });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc  Get top rated movies
// @route GET /api/movies/top-rated
export const getTopRated = async (req, res) => {
    try {
        const data = await tmdbGet('/movie/top_rated');
        res.json({ success: true, results: data.results });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc  Get hidden gems (highly rated, lower popularity)
// @route GET /api/movies/hidden-gems
export const getHiddenGems = async (req, res) => {
    try {
        const data = await tmdbGet('/discover/movie', {
            sort_by: 'vote_average.desc',
            'vote_count.gte': 200,
            'vote_average.gte': 7.5,
            'popularity.lte': 20, // keep it somewhat obscure
            page: 1,
            language: 'en-US'
        });
        res.json({ success: true, results: data.results });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc  Get short watches (runtime <= 90 mins)
// @route GET /api/movies/short-watches
export const getShortWatches = async (req, res) => {
    try {
        const data = await tmdbGet('/discover/movie', {
            sort_by: 'popularity.desc',
            'with_runtime.lte': 95,
            'vote_count.gte': 100,
            page: 1,
            language: 'en-US'
        });
        res.json({ success: true, results: data.results });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc  Get movie genres
// @route GET /api/movies/genres
export const getGenres = async (req, res) => {
    try {
        const data = await tmdbGet('/genre/movie/list');
        res.json({ success: true, genres: data.genres });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
