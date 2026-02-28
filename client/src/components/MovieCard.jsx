import { Link } from 'react-router-dom';
import { useState, useRef } from 'react';
import { getPosterUrl } from '../utils/helpers';
import { Star, Plus, Check, Calendar, Play } from 'lucide-react';
import { watchlistAPI, movieAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const MovieCard = ({ movie, inWatchlist: initialInWatchlist = false, onRemove }) => {
    const { isAuthenticated } = useAuth();
    const [inWatchlist, setInWatchlist] = useState(initialInWatchlist);
    const [loading, setLoading] = useState(false);
    const [isHovered, setIsHovered] = useState(false);
    const [trailerKey, setTrailerKey] = useState(null);
    const hoverTimerRef = useRef(null);

    const handleMouseEnter = () => {
        setIsHovered(true);
        hoverTimerRef.current = setTimeout(async () => {
            if (!trailerKey) {
                try {
                    const res = await movieAPI.getDetails(movie.id || movie.movieId);
                    if (res.data?.videos?.length > 0) {
                        setTrailerKey(res.data.videos[0].key);
                    }
                } catch (e) { }
            }
        }, 1000); // 1-second hover delay before fetching and playing
    };

    const handleMouseLeave = () => {
        setIsHovered(false);
        if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    };

    const posterUrl = getPosterUrl(movie.poster_path);
    const year = movie.release_date ? new Date(movie.release_date).getFullYear() : '';
    const rating = movie.vote_average ? parseFloat(movie.vote_average).toFixed(1) : 'N/A';

    const handleWatchlist = async (e) => {
        e.preventDefault();
        if (!isAuthenticated) {
            toast.error('Please login to add to watchlist');
            return;
        }
        setLoading(true);
        try {
            if (inWatchlist) {
                await watchlistAPI.remove(movie.id || movie.movieId);
                setInWatchlist(false);
                toast.success('Removed from watchlist');
                if (onRemove) onRemove(movie.id || movie.movieId);
            } else {
                await watchlistAPI.add({
                    movieId: movie.id,
                    title: movie.title,
                    poster_path: movie.poster_path,
                    backdrop_path: movie.backdrop_path,
                    overview: movie.overview,
                    vote_average: movie.vote_average,
                    release_date: movie.release_date,
                    genre_ids: movie.genre_ids || [],
                });
                setInWatchlist(true);
                toast.success('Added to watchlist! 🎬');
            }
        } catch (err) {
            toast.error(err.response?.data?.message || 'Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    const MOOD_TEXTS = {
        happy: "Uplifting and fun to boost your mood",
        sad: "Emotional journey match for you",
        excited: "Action-packed thrill ride",
        scared: "Dark and gripping matching your mood",
        relaxed: "Perfect chill and calm watch",
        romantic: "A beautiful love story for you",
        adventurous: "An epic journey matching your vibe",
        nostalgic: "A timeless classic for your memories",
    };

    return (
        <div
            className="relative group z-0 hover:z-50 transition-all duration-300"
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
        >
            <Link
                to={`/movie/${movie.id || movie.movieId}`}
                className="block relative bg-dark-800 rounded-2xl transition-all duration-300 hover:scale-110 hover:shadow-[0_0_40px_rgba(var(--brand-500),0.3)] shadow-lg origin-center overflow-hidden"
            >
                {/* Poster Content */}
                <div className="relative aspect-[2/3] w-full bg-dark-800 overflow-hidden">
                    {posterUrl ? (
                        <img src={posterUrl} alt={movie.title} className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${(isHovered && trailerKey) ? 'opacity-0' : 'opacity-100'}`} loading="lazy" />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center bg-dark-700">
                            <span className="text-4xl">🎬</span>
                        </div>
                    )}

                    {/* Autoplay Trailer Overlay */}
                    {isHovered && trailerKey && (
                        <div className="absolute inset-0 bg-black z-0 pointer-events-none animate-fade-in">
                            <iframe
                                src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1&mute=1&controls=0&loop=1&playlist=${trailerKey}&modestbranding=1&rel=0`}
                                className="w-full h-full scale-150 transform transition-transform duration-[20s] opacity-80"
                                allow="autoplay"
                                allowFullScreen
                                title="Trailer"
                            />
                        </div>
                    )}

                    {/* Default Watchlist & Rating (always seen initially, fades out or stays on hover) */}
                    <button
                        onClick={handleWatchlist}
                        disabled={loading}
                        className={`absolute top-3 right-3 w-8 h-8 rounded-full flex z-20 items-center justify-center transition-all duration-200
                ${inWatchlist
                                ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/50'
                                : 'bg-black/60 text-white/70 hover:bg-brand-500 hover:text-white opacity-0 group-hover:opacity-100'
                            } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                        title={inWatchlist ? 'Remove from watchlist' : 'Add to watchlist'}
                    >
                        {inWatchlist ? <Check size={14} /> : <Plus size={14} />}
                    </button>

                    <div className="absolute top-3 left-3 flex items-center gap-1 bg-black/70 backdrop-blur-sm rounded-lg px-2 py-1 z-20">
                        <Star size={11} className="text-yellow-400 fill-yellow-400" />
                        <span className="text-xs font-semibold text-white">{rating}</span>
                    </div>

                    {/* Netflix Expanding Blur Hover Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/60 to-black/20 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col justify-end p-4 z-10 pointer-events-none">

                        <h3 className="font-bold text-white leading-tight mb-1 text-base shadow-sm">
                            {movie.title}
                        </h3>

                        <div className="flex items-center gap-2 mt-1 text-white/80 text-xs font-medium mb-2">
                            <span className="text-brand-400">{rating} ★</span>
                            <span>•</span>
                            <Calendar size={11} /> <span>{year}</span>
                        </div>

                        {movie.overview && (
                            <p className="text-white/60 text-[10px] line-clamp-3 mb-3 leading-relaxed">
                                {movie.overview}
                            </p>
                        )}

                        {movie.selectedMood && MOOD_TEXTS[movie.selectedMood] && (
                            <div className="py-1 px-2 rounded-lg bg-brand-500/20 border border-brand-500/30 text-[9px] text-brand-100 font-medium leading-tight mb-2">
                                🤖 AI: {MOOD_TEXTS[movie.selectedMood]}
                            </div>
                        )}

                        <div className="w-full bg-white/10 hover:bg-white/20 backdrop-blur-sm text-center py-2 rounded-lg text-xs font-semibold text-white transition-colors pointer-events-auto">
                            View Details
                        </div>
                    </div>
                </div>

                {/* Base Info Strip (Hidden on exact hover to let overlay shine, or kept visible?) */}
                <div className="p-3 bg-dark-800 border-t border-dark-600 group-hover:bg-dark-700 transition-colors duration-300 shrink-0">
                    <h3 className="font-semibold text-sm text-white truncate group-hover:text-brand-400 transition-colors">
                        {movie.title}
                    </h3>
                    <div className="flex items-center justify-between mt-1 text-white/50 text-xs">
                        <div className="flex items-center gap-1">
                            <Calendar size={11} />
                            <span>{year}</span>
                        </div>
                        {movie.selectedMood && <span className="text-brand-400 font-medium text-[10px] bg-brand-500/10 px-1.5 py-0.5 rounded">AI Match</span>}
                    </div>
                </div>
            </Link>
        </div>
    );
};

export default MovieCard;
