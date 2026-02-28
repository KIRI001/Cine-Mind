import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { movieAPI, watchlistAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getBackdropUrl, getPosterUrl, formatDate, formatRuntime, formatVote, formatCurrency } from '../utils/helpers';
import MovieCard from '../components/MovieCard';
import { ArrowLeft, Star, Clock, Calendar, DollarSign, Plus, Check, Play, Globe } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

const MovieDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [inWatchlist, setInWatchlist] = useState(false);
    const [wlLoading, setWlLoading] = useState(false);
    const [trailerKey, setTrailerKey] = useState(null);
    const [showTrailer, setShowTrailer] = useState(false);

    useEffect(() => {
        window.scrollTo(0, 0);
        const fetchDetails = async () => {
            setLoading(true);
            try {
                const res = await movieAPI.getDetails(id);
                setData(res.data);
                if (res.data.videos?.length > 0) setTrailerKey(res.data.videos[0].key);

                // Add to recently viewed locally
                const m = res.data.movie;
                const recent = JSON.parse(localStorage.getItem('recentlyViewed') || '[]');
                const newRecent = [m, ...recent.filter((r) => r.id !== m.id)].slice(0, 15);
                localStorage.setItem('recentlyViewed', JSON.stringify(newRecent));
                if (isAuthenticated) {
                    const wl = await watchlistAPI.check(id);
                    setInWatchlist(wl.data.inWatchlist);
                }
            } catch (err) {
                toast.error('Failed to load movie details');
            } finally {
                setLoading(false);
            }
        };
        fetchDetails();
    }, [id, isAuthenticated]);

    const handleWatchlist = async () => {
        if (!isAuthenticated) { toast.error('Please login first'); return; }
        setWlLoading(true);
        try {
            if (inWatchlist) {
                await watchlistAPI.remove(id);
                setInWatchlist(false);
                toast.success('Removed from watchlist');
            } else {
                const m = data.movie;
                await watchlistAPI.add({
                    movieId: m.id, title: m.title, poster_path: m.poster_path,
                    backdrop_path: m.backdrop_path, overview: m.overview,
                    vote_average: m.vote_average, release_date: m.release_date,
                    genre_ids: m.genres?.map((g) => g.id) || [],
                });
                setInWatchlist(true);
                toast.success('Added to watchlist! 🎬');
            }
        } catch (err) {
            toast.error(err.response?.data?.message || 'Something went wrong');
        } finally {
            setWlLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen pt-16">
                <div className="h-96 skeleton" />
                <div className="max-w-5xl mx-auto px-4 py-8 space-y-4">
                    <div className="h-8 skeleton rounded w-1/2" />
                    <div className="h-4 skeleton rounded w-1/3" />
                    <div className="h-32 skeleton rounded" />
                </div>
            </div>
        );
    }

    if (!data) return <div className="min-h-screen flex items-center justify-center text-white/50">Movie not found</div>;

    const { movie, credits, videos, similar } = data;
    const backdropUrl = getBackdropUrl(movie.backdrop_path);
    const posterUrl = getPosterUrl(movie.poster_path);

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="min-h-screen bg-black"
        >
            {/* Backdrop Hero - Theater Mode */}
            <div className="fixed inset-0 min-h-screen -z-10 bg-black">
                {backdropUrl && (
                    <img src={backdropUrl} alt={movie.title} className="w-full h-full object-cover opacity-30" />
                )}
                {/* Heavy cinematic dims */}
                <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/60 to-black" />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/80" />
            </div>

            {/* Back button */}
            <button onClick={() => navigate(-1)} className="absolute top-20 left-4 md:left-8 flex items-center gap-2 glass px-3 py-2 rounded-xl text-sm text-white/80 hover:text-white transition-all hover:bg-white/10">
                <ArrowLeft size={16} /> Back
            </button>

            {/* Trailer button */}
            {trailerKey && (
                <button onClick={() => setShowTrailer(true)} className="absolute bottom-8 left-4 md:left-8 flex items-center gap-2 btn-primary">
                    <Play size={18} /> Watch Trailer
                </button>
            )}

            {/* Main content - Centered Theater Layout */}
            <div className="max-w-5xl mx-auto px-4 pt-32 pb-20 relative z-10">
                <div className="flex flex-col items-center text-center gap-8">
                    {/* Poster */}
                    <motion.div
                        initial={{ scale: 0.9, y: 20 }}
                        animate={{ scale: 1, y: 0 }}
                        transition={{ delay: 0.2, type: 'spring' }}
                        className="flex-shrink-0"
                    >
                        <div className="w-56 md:w-72 rounded-[2rem] overflow-hidden shadow-[0_30px_60px_rgba(0,0,0,1)] ring-1 ring-white/10 relative group">
                            {posterUrl ? (
                                <img src={posterUrl} alt={movie.title} className="w-full h-full object-cover" />
                            ) : (
                                <div className="aspect-[2/3] bg-dark-700 flex items-center justify-center text-4xl">🎬</div>
                            )}

                            {/* Trailer Button Overlay on Poster */}
                            {trailerKey && (
                                <div className="absolute inset-0 bg-black/40 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center">
                                    <button onClick={() => setShowTrailer(true)} className="w-16 h-16 bg-brand-500 rounded-full flex items-center justify-center shadow-lg shadow-brand-500/40 hover:scale-110 transition-transform">
                                        <Play size={32} className="text-white ml-2" />
                                    </button>
                                </div>
                            )}
                        </div>
                    </motion.div>

                    {/* Details */}
                    <div className="flex-1 min-w-0 flex flex-col items-center">
                        <motion.h1
                            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
                            className="font-display font-bold text-4xl md:text-6xl text-white mb-3"
                        >
                            {movie.title}
                        </motion.h1>
                        {movie.tagline && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="text-brand-400 italic mb-6 text-xl">"{movie.tagline}"</motion.p>}

                        {/* Meta badges */}
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="flex flex-wrap justify-center gap-3 mb-8">
                            <div className="flex items-center gap-1.5 bg-white/5 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 shadow-xl">
                                <Star size={16} className="text-yellow-400 fill-yellow-400 drop-shadow-[0_0_10px_rgba(250,204,21,0.5)]" />
                                <span className="text-base font-semibold text-white">{formatVote(movie.vote_average)}</span>
                            </div>
                            <div className="flex items-center gap-1.5 bg-white/5 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 shadow-xl">
                                <Clock size={16} className="text-brand-400" />
                                <span className="text-sm text-white/90">{formatRuntime(movie.runtime)}</span>
                            </div>
                            <div className="flex items-center gap-1.5 bg-white/5 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 shadow-xl">
                                <Calendar size={16} className="text-brand-400" />
                                <span className="text-sm text-white/90">{formatDate(movie.release_date)}</span>
                            </div>
                        </motion.div>

                        {/* Genres */}
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="flex flex-wrap justify-center gap-2 mb-8">
                            {movie.genres?.map((g) => (
                                <span key={g.id} className="px-4 py-1.5 rounded-full bg-brand-500/20 text-brand-300 text-sm font-medium tracking-wide border border-brand-500/30">
                                    {g.name}
                                </span>
                            ))}
                        </motion.div>

                        {/* Overview */}
                        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }} className="text-white/80 leading-relaxed md:text-lg mb-8 max-w-3xl text-center">
                            {movie.overview}
                        </motion.p>

                        {/* Watchlist button */}
                        <motion.button initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }} onClick={handleWatchlist} disabled={wlLoading} className={`flex items-center gap-3 px-8 py-4 rounded-2xl font-bold transition-all duration-300 text-lg shadow-2xl ${inWatchlist ? 'bg-black/50 border border-brand-500/50 text-brand-400 hover:bg-red-500/10 hover:border-red-500/50 hover:text-red-400 shadow-[0_0_20px_rgba(var(--brand-500),0.2)]' : 'bg-gradient-to-br from-brand-600 to-purple-600 hover:from-brand-500 hover:to-purple-500 text-white shadow-[0_0_30px_rgba(var(--brand-500),0.5)] hover:shadow-[0_0_50px_rgba(var(--brand-500),0.7)] hover:scale-105'}`}>
                            {inWatchlist ? <><Check size={22} /> Watchlisted</> : <><Plus size={22} /> Add to Watchlist</>}
                        </motion.button>
                    </div>
                    {/* Cast */}
                    {credits?.length > 0 && (
                        <section className="mt-16 w-full text-center">
                            <h2 className="section-title text-3xl font-bold mb-6">Cast</h2>
                            <div className="flex gap-4 overflow-x-auto hide-scrollbar pb-4 pt-2">
                                {credits.map((actor) => (
                                    <div key={actor.id} className="flex-shrink-0 w-32 text-center group cursor-pointer hover:scale-105 transition-transform duration-300">
                                        <div className="w-32 h-32 rounded-full overflow-hidden bg-dark-700 mb-3 shadow-lg border-2 border-transparent group-hover:border-brand-500 transition-colors">
                                            {actor.profile_path ? (
                                                <img src={`https://image.tmdb.org/t/p/w185${actor.profile_path}`} alt={actor.name} className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-4xl">👤</div>
                                            )}
                                        </div>
                                        <p className="text-sm font-semibold text-white truncate">{actor.name}</p>
                                        <p className="text-xs text-brand-400 font-medium mt-1 truncate">{actor.character}</p>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                    {/* Similar movies */}
                    {similar?.length > 0 && (
                        <section className="mt-16 w-full">
                            <h2 className="section-title text-3xl font-bold mb-6 text-center">You Might Also Like</h2>
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
                                {similar.map((m) => <MovieCard key={m.id} movie={m} />)}
                            </div>
                        </section>
                    )}
                </div>
            </div>

            {/* Trailer Modal */}
            {showTrailer && trailerKey && (
                <div onClick={() => setShowTrailer(false)} className="fixed inset-0 bg-black/90 z-[100] flex items-center justify-center p-4 backdrop-blur-md">
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.9, opacity: 0 }}
                        className="w-full max-w-4xl aspect-video relative shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <iframe
                            src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1`}
                            className="w-full h-full rounded-2xl ring-1 ring-white/20"
                            allowFullScreen
                            allow="autoplay"
                            title="Trailer"
                        />
                        <button onClick={() => setShowTrailer(false)} className="absolute -top-12 right-0 text-white/50 hover:text-white glass p-3 rounded-full hover:bg-red-500/20 hover:text-red-400 transition-all">
                            ✕
                        </button>
                    </motion.div>
                </div>
            )}
        </motion.div>
    );
};

export default MovieDetails;
