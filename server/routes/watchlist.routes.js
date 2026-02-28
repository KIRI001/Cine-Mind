import express from 'express';
import {
    getWatchlist,
    addToWatchlist,
    removeFromWatchlist,
    toggleWatched,
    checkWatchlist,
} from '../controllers/watchlist.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

// All watchlist routes require authentication
router.use(protect);

router.get('/', getWatchlist);
router.post('/', addToWatchlist);
router.get('/check/:movieId', checkWatchlist);
router.delete('/:movieId', removeFromWatchlist);
router.patch('/:movieId/toggle', toggleWatched);

export default router;
