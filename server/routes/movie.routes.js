import express from 'express';
import {
    getMoodMovies,
    getTrending,
    getMovieDetails,
    searchMovies,
    getPopular,
    getTopRated,
    getGenres,
    getHiddenGems,
    getShortWatches,
} from '../controllers/movie.controller.js';

const router = express.Router();

router.get('/trending', getTrending);
router.get('/popular', getPopular);
router.get('/top-rated', getTopRated);
router.get('/hidden-gems', getHiddenGems);
router.get('/short-watches', getShortWatches);
router.get('/genres', getGenres);
router.get('/search', searchMovies);
router.get('/mood/:mood', getMoodMovies);
router.get('/:id', getMovieDetails);

export default router;
