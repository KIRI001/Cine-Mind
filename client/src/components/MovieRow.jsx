import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import MovieCard from './MovieCard';
import { SkeletonRow } from './SkeletonCard';
import { motion, AnimatePresence } from 'framer-motion';

const MovieRow = ({ title, icon: Icon, movies, watchlistIds, loading, selectedMood }) => {
    const rowRef = useRef(null);

    const scroll = (direction) => {
        if (rowRef.current) {
            const { scrollLeft, clientWidth } = rowRef.current;
            const scrollTo = direction === 'left' ? scrollLeft - clientWidth + 50 : scrollLeft + clientWidth - 50;
            rowRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
        }
    };

    if (loading) {
        return (
            <div className="mb-10">
                <div className="flex items-center gap-2 mb-4">
                    {Icon && <Icon className="text-brand-400" size={20} />}
                    <h2 className="section-title mb-0 text-xl md:text-2xl">{title}</h2>
                </div>
                <SkeletonRow count={5} />
            </div>
        );
    }

    if (!movies || movies.length === 0) return null;

    return (
        <div className="mb-10 group relative">
            <div className="flex items-center gap-2 mb-4">
                {Icon && <Icon className="text-brand-400" size={20} />}
                <h2 className="section-title mb-0 text-xl md:text-2xl">{title}</h2>
            </div>

            <div className="relative">
                {/* Scroll Indicators */}
                <button
                    onClick={() => scroll('left')}
                    className="absolute left-0 top-1/2 -translate-y-1/2 z-10 p-2 bg-black/60 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-0 hover:bg-brand-500 backdrop-blur-md hidden md:block -ml-5"
                >
                    <ChevronLeft size={24} />
                </button>
                <button
                    onClick={() => scroll('right')}
                    className="absolute right-0 top-1/2 -translate-y-1/2 z-10 p-2 bg-black/60 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-0 hover:bg-brand-500 backdrop-blur-md hidden md:block -mr-5"
                >
                    <ChevronRight size={24} />
                </button>

                {/* Movie List */}
                <div
                    ref={rowRef}
                    className="flex overflow-x-auto gap-4 md:gap-6 pb-6 pt-4 px-2 snap-x hide-scrollbar pointer-events-auto"
                >
                    <AnimatePresence>
                        {movies.map((movie, idx) => (
                            <motion.div
                                key={movie.id}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: idx * 0.05 }}
                                className="snap-start flex-none w-[160px] md:w-[220px]"
                            >
                                <MovieCard
                                    movie={movie}
                                    inWatchlist={watchlistIds.includes(movie.id)}
                                    selectedMood={selectedMood}
                                />
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};

export default MovieRow;
