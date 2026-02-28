import MovieCard from './MovieCard';

const MovieGrid = ({ movies, title, watchlistIds = [], onRemove, selectedMood }) => {
    if (!movies || movies.length === 0) return null;

    return (
        <section>
            {title && <h2 className="section-title">{title}</h2>}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {movies.map((movie) => (
                    <MovieCard
                        key={movie.id || movie.movieId}
                        movie={selectedMood ? { ...movie, selectedMood } : movie}
                        inWatchlist={watchlistIds.includes(movie.id || movie.movieId)}
                        onRemove={onRemove}
                    />
                ))}
            </div>
        </section>
    );
};

export default MovieGrid;
