import Watchlist from '../models/watchlist.model.js';

// @desc  Get user's watchlist
// @route GET /api/watchlist
export const getWatchlist = async (req, res) => {
    try {
        const items = await Watchlist.find({ user: req.user._id }).sort({ addedAt: -1 });
        res.json({ success: true, watchlist: items, count: items.length });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc  Add movie to watchlist
// @route POST /api/watchlist
export const addToWatchlist = async (req, res) => {
    try {
        const { movieId, title, poster_path, backdrop_path, overview, vote_average, release_date, genre_ids } = req.body;

        if (!movieId || !title) {
            return res.status(400).json({ success: false, message: 'movieId and title are required' });
        }

        const existing = await Watchlist.findOne({ user: req.user._id, movieId });
        if (existing) {
            return res.status(409).json({ success: false, message: 'Movie is already in your watchlist' });
        }

        const item = await Watchlist.create({
            user: req.user._id,
            movieId,
            title,
            poster_path: poster_path || null,
            backdrop_path: backdrop_path || null,
            overview: overview || '',
            vote_average: vote_average || 0,
            release_date: release_date || '',
            genre_ids: genre_ids || [],
        });

        res.status(201).json({ success: true, message: 'Added to watchlist', item });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc  Remove movie from watchlist
// @route DELETE /api/watchlist/:movieId
export const removeFromWatchlist = async (req, res) => {
    try {
        const { movieId } = req.params;

        const item = await Watchlist.findOneAndDelete({
            user: req.user._id,
            movieId: parseInt(movieId),
        });

        if (!item) {
            return res.status(404).json({ success: false, message: 'Movie not found in watchlist' });
        }

        res.json({ success: true, message: 'Removed from watchlist' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc  Toggle watched status
// @route PATCH /api/watchlist/:movieId/toggle
export const toggleWatched = async (req, res) => {
    try {
        const { movieId } = req.params;

        const item = await Watchlist.findOne({ user: req.user._id, movieId: parseInt(movieId) });
        if (!item) {
            return res.status(404).json({ success: false, message: 'Movie not found in watchlist' });
        }

        item.watched = !item.watched;
        await item.save();

        res.json({ success: true, watched: item.watched, message: `Marked as ${item.watched ? 'watched' : 'unwatched'}` });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc  Check if a movie is in the user's watchlist
// @route GET /api/watchlist/check/:movieId
export const checkWatchlist = async (req, res) => {
    try {
        const { movieId } = req.params;
        const item = await Watchlist.findOne({ user: req.user._id, movieId: parseInt(movieId) });
        res.json({ success: true, inWatchlist: !!item, watched: item?.watched || false });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
