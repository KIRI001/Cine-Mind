import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { watchlistAPI } from '../services/api';
import { getPosterUrl, formatVote } from '../utils/helpers';
import { useAuth } from '../context/AuthContext';
import { Heart, Trash2, CheckCircle, Circle, Star, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';

const Watchlist = () => {
    const { user } = useAuth();
    const [watchlist, setWatchlist] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all | watched | unwatched

    useEffect(() => {
        const fetchWatchlist = async () => {
            try {
                const res = await watchlistAPI.getAll();
                setWatchlist(res.data.watchlist || []);
            } catch (err) {
                toast.error('Failed to load watchlist');
            } finally {
                setLoading(false);
            }
        };
        fetchWatchlist();
    }, []);

    const handleRemove = async (movieId) => {
        try {
            await watchlistAPI.remove(movieId);
            setWatchlist((prev) => prev.filter((m) => m.movieId !== movieId));
            toast.success('Removed from watchlist');
        } catch {
            toast.error('Failed to remove');
        }
    };

    const handleToggleWatched = async (movieId) => {
        try {
            const res = await watchlistAPI.toggle(movieId);
            setWatchlist((prev) =>
                prev.map((m) => m.movieId === movieId ? { ...m, watched: res.data.watched } : m)
            );
            toast.success(res.data.message);
        } catch {
            toast.error('Failed to update');
        }
    };

    const filtered = watchlist.filter((m) => {
        if (filter === 'watched') return m.watched;
        if (filter === 'unwatched') return !m.watched;
        return true;
    });

    if (loading) {
        return (
            <div className="min-h-screen pt-24 px-4 max-w-7xl mx-auto">
                <div className="h-8 skeleton rounded w-48 mb-8" />
                <div className="space-y-4">
                    {[1, 2, 3, 4, 5].map((i) => <div key={i} className="h-32 skeleton rounded-2xl" />)}
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen pt-24 px-4 pb-20 max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
                <div>
                    <h1 className="font-display font-bold text-4xl text-white mb-1">My Watchlist</h1>
                    <p className="text-white/50">{user?.username} · {watchlist.length} movies</p>
                </div>
                {/* Filter tabs */}
                <div className="flex gap-2 p-1 glass rounded-xl">
                    {['all', 'unwatched', 'watched'].map((f) => (
                        <button key={f} onClick={() => setFilter(f)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all duration-200
                ${filter === f ? 'bg-brand-500 text-white' : 'text-white/60 hover:text-white'}`}>
                            {f}
                        </button>
                    ))}
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 mb-8">
                {[
                    { label: 'Total', value: watchlist.length, emoji: '🎬' },
                    { label: 'Watched', value: watchlist.filter((m) => m.watched).length, emoji: '✅' },
                    { label: 'To Watch', value: watchlist.filter((m) => !m.watched).length, emoji: '⏳' },
                ].map((stat) => (
                    <div key={stat.label} className="glass rounded-2xl p-4 text-center">
                        <div className="text-2xl mb-1">{stat.emoji}</div>
                        <div className="font-display font-bold text-2xl text-white">{stat.value}</div>
                        <div className="text-xs text-white/50">{stat.label}</div>
                    </div>
                ))}
            </div>

            {/* Empty state */}
            {watchlist.length === 0 ? (
                <div className="text-center py-20">
                    <Heart size={64} className="text-white/10 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-white/60 mb-2">Your watchlist is empty</h3>
                    <p className="text-white/30 mb-6">Start adding movies you want to watch</p>
                    <Link to="/" className="btn-primary">Discover Movies</Link>
                </div>
            ) : filtered.length === 0 ? (
                <div className="text-center py-20 text-white/40">No {filter} movies found.</div>
            ) : (
                <div className="space-y-4">
                    {filtered.map((movie) => (
                        <div key={movie.movieId}
                            className={`glass rounded-2xl p-4 flex gap-4 transition-all duration-300 hover:border-brand-500/30
                ${movie.watched ? 'opacity-70' : ''}`}>
                            {/* Poster thumbnail */}
                            <Link to={`/movie/${movie.movieId}`} className="flex-shrink-0">
                                <div className="w-16 h-24 rounded-xl overflow-hidden bg-dark-700">
                                    {movie.poster_path ? (
                                        <img src={getPosterUrl(movie.poster_path)} alt={movie.title} className="w-full h-full object-cover hover:scale-105 transition-transform" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-2xl">🎬</div>
                                    )}
                                </div>
                            </Link>

                            {/* Info */}
                            <div className="flex-1 min-w-0">
                                <Link to={`/movie/${movie.movieId}`}>
                                    <h3 className={`font-semibold text-lg hover:text-brand-400 transition-colors truncate ${movie.watched ? 'line-through text-white/50' : 'text-white'}`}>
                                        {movie.title}
                                    </h3>
                                </Link>
                                <div className="flex items-center gap-3 mt-1 text-sm text-white/50">
                                    <span className="flex items-center gap-1">
                                        <Star size={12} className="text-yellow-400 fill-yellow-400" />
                                        {formatVote(movie.vote_average)}
                                    </span>
                                    {movie.release_date && (
                                        <span className="flex items-center gap-1">
                                            <Calendar size={12} />
                                            {new Date(movie.release_date).getFullYear()}
                                        </span>
                                    )}
                                </div>
                                <p className="text-white/40 text-sm mt-2 line-clamp-2">{movie.overview}</p>
                            </div>

                            {/* Actions */}
                            <div className="flex flex-col gap-2 flex-shrink-0">
                                <button onClick={() => handleToggleWatched(movie.movieId)}
                                    className={`p-2 rounded-xl transition-all ${movie.watched ? 'text-green-400 hover:bg-green-500/10' : 'text-white/40 hover:text-green-400 hover:bg-green-500/10'}`}
                                    title={movie.watched ? 'Mark as unwatched' : 'Mark as watched'}>
                                    {movie.watched ? <CheckCircle size={20} /> : <Circle size={20} />}
                                </button>
                                <button onClick={() => handleRemove(movie.movieId)}
                                    className="p-2 rounded-xl text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-all"
                                    title="Remove from watchlist">
                                    <Trash2 size={20} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Watchlist;
