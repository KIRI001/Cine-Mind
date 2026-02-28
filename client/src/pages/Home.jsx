import { useState, useEffect } from 'react';
import { movieAPI, watchlistAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import MovieGrid from '../components/MovieGrid';
import { SkeletonGrid } from '../components/SkeletonCard';
import { MOOD_LIST } from '../utils/helpers';
import { TrendingUp, Sparkles, ChevronRight, Star, Clock, History, Diamond } from 'lucide-react';
import { motion } from 'framer-motion';
import MovieRow from '../components/MovieRow';
import toast from 'react-hot-toast';

const Home = () => {
    const { isAuthenticated } = useAuth();
    const [trending, setTrending] = useState([]);
    const [topRated, setTopRated] = useState([]);
    const [hiddenGems, setHiddenGems] = useState([]);
    const [shortWatches, setShortWatches] = useState([]);
    const [recentlyViewed, setRecentlyViewed] = useState([]);
    const [moodMovies, setMoodMovies] = useState([]);
    const [selectedMood, setSelectedMood] = useState(null);
    const [watchlistIds, setWatchlistIds] = useState([]);
    const [loadingMain, setLoadingMain] = useState(true);
    const [loadingMood, setLoadingMood] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [trendRes, topRes, gemsRes, shortsRes] = await Promise.all([
                    movieAPI.getTrending(),
                    movieAPI.getTopRated(),
                    movieAPI.getHiddenGems(),
                    movieAPI.getShortWatches()
                ]);
                setTrending(trendRes.data.results || []);
                setTopRated(topRes.data.results || []);
                setHiddenGems(gemsRes.data.results || []);
                setShortWatches(shortsRes.data.results || []);
            } catch (err) {
                toast.error('Failed to load movies');
            } finally {
                setLoadingMain(false);
            }
        };
        fetchData();

        // Load recently viewed
        try {
            const recent = JSON.parse(localStorage.getItem('recentlyViewed') || '[]');
            setRecentlyViewed(recent);
        } catch { }

        // Clean up theme when leaving Home? Optional, let's keep the theme if they navigate away!
    }, []);

    useEffect(() => {
        if (!isAuthenticated) return;
        const fetchWatchlist = async () => {
            try {
                const res = await watchlistAPI.getAll();
                setWatchlistIds((res.data.watchlist || []).map((w) => w.movieId));
            } catch { }
        };
        fetchWatchlist();
    }, [isAuthenticated]);

    const handleMoodSelect = async (mood) => {
        setSelectedMood(mood.id);
        document.documentElement.setAttribute('data-theme', mood.id);
        setLoadingMood(true);
        try {
            const res = await movieAPI.getMoodMovies(mood.id);
            setMoodMovies(res.data.results || []);
        } catch (err) {
            toast.error('Could not load mood movies');
        } finally {
            setLoadingMood(false);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="min-h-screen"
        >
            {/* Hero Section */}
            <div className="relative overflow-hidden pt-24 pb-16 px-4">
                {/* Background blobs */}
                <div className="absolute top-20 left-1/4 w-96 h-96 bg-brand-600/20 rounded-full blur-3xl pointer-events-none animate-pulse-slow transition-colors duration-700" />
                <div className="absolute top-40 right-1/4 w-72 h-72 bg-brand-400/15 rounded-full blur-3xl pointer-events-none animate-pulse-slow transition-colors duration-700" style={{ animationDelay: '1s' }} />

                <div className="max-w-7xl mx-auto text-center relative">
                    <div className="inline-flex items-center gap-2 glass px-4 py-2 rounded-full text-sm text-brand-300 mb-6 animate-fade-in transition-colors">
                        <Sparkles size={14} />
                        AI-Powered Mood Recommendations
                    </div>
                    <h1 className="font-display font-bold text-5xl md:text-7xl mb-4 animate-fade-in glow-text">
                        <span className="text-gradient transition-colors duration-700">CineMind</span>
                    </h1>
                    <p className="text-white/60 text-lg md:text-xl max-w-2xl mx-auto mb-12 animate-fade-in">
                        Discover movies that match your mood. AI-curated recommendations powered by TMDB.
                    </p>

                    {/* Mood Selector */}
                    <div className="animate-slide-up">
                        <p className="text-white/50 text-sm mb-5 flex items-center justify-center gap-2">
                            <Sparkles size={14} className="text-brand-400" />
                            How are you feeling today?
                        </p>
                        <div className="grid grid-cols-4 md:grid-cols-8 gap-3 max-w-3xl mx-auto">
                            {MOOD_LIST.map((mood) => (
                                <button
                                    key={mood.id}
                                    onClick={() => handleMoodSelect(mood)}
                                    className={`relative flex flex-col items-center gap-2 p-3 rounded-2xl border transition-all duration-300 hover:scale-110 active:scale-95 group
                    ${selectedMood === mood.id
                                            ? `bg-brand-500/20 border-brand-500/50 shadow-lg shadow-brand-500/20`
                                            : 'bg-dark-800/60 border-white/5 hover:border-brand-500/30'
                                        }`}
                                >
                                    <span className="text-2xl group-hover:scale-110 transition-transform">{mood.emoji}</span>
                                    <span className={`text-xs font-medium transition-colors ${selectedMood === mood.id ? 'text-brand-400' : 'text-white/70 group-hover:text-white'}`}>{mood.label}</span>
                                    {selectedMood === mood.id && (
                                        <motion.div layoutId="mood-indicator" className="absolute inset-0 border-2 border-brand-500 rounded-2xl pointer-events-none" />
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 pb-20 space-y-2">

                {/* Mood Movies */}
                {(selectedMood || loadingMood) && (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
                        <MovieRow
                            title={`${MOOD_LIST.find((m) => m.id === selectedMood)?.label} Picks`}
                            icon={Sparkles}
                            movies={moodMovies}
                            watchlistIds={watchlistIds}
                            loading={loadingMood}
                            selectedMood={selectedMood}
                        />
                    </motion.div>
                )}

                {/* Recently Viewed */}
                {recentlyViewed.length > 0 && !loadingMain && (
                    <MovieRow
                        title="Continue Watching"
                        icon={History}
                        movies={recentlyViewed}
                        watchlistIds={watchlistIds}
                        loading={false}
                    />
                )}

                {/* Trending */}
                <MovieRow
                    title="Trending This Week"
                    icon={TrendingUp}
                    movies={trending}
                    watchlistIds={watchlistIds}
                    loading={loadingMain}
                />

                {/* Hidden Gems */}
                <MovieRow
                    title="Hidden Gems"
                    icon={Diamond}
                    movies={hiddenGems}
                    watchlistIds={watchlistIds}
                    loading={loadingMain}
                />

                {/* Top Rated */}
                <MovieRow
                    title="Highly Rated"
                    icon={Star}
                    movies={topRated}
                    watchlistIds={watchlistIds}
                    loading={loadingMain}
                />

                {/* Short Watches */}
                <MovieRow
                    title="Short Watches (Under 90m)"
                    icon={Clock}
                    movies={shortWatches}
                    watchlistIds={watchlistIds}
                    loading={loadingMain}
                />
            </div>
        </motion.div>
    );
};

export default Home;
