import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { movieAPI } from '../services/api';
import MovieGrid from '../components/MovieGrid';
import { SkeletonGrid } from '../components/SkeletonCard';
import { Search as SearchIcon, Film } from 'lucide-react';
import toast from 'react-hot-toast';

const Search = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const [query, setQuery] = useState(searchParams.get('q') || '');
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [totalResults, setTotalResults] = useState(0);
    const [popular, setPopular] = useState([]);
    const [loadingPopular, setLoadingPopular] = useState(true);

    useEffect(() => {
        const fetchPopular = async () => {
            try {
                const res = await movieAPI.getPopular();
                setPopular(res.data.results || []);
            } catch { }
            finally { setLoadingPopular(false); }
        };
        fetchPopular();
    }, []);

    const performSearch = useCallback(async (q, p = 1) => {
        if (!q.trim()) return;
        setLoading(true);
        try {
            const res = await movieAPI.search(q, p);
            if (p === 1) setResults(res.data.results || []);
            else setResults((prev) => [...prev, ...(res.data.results || [])]);
            setTotalPages(res.data.total_pages || 0);
            setTotalResults(res.data.total_results || 0);
        } catch (err) {
            toast.error('Search failed. Try again.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const q = searchParams.get('q');
        if (q) {
            setQuery(q);
            setPage(1);
            performSearch(q, 1);
        }
    }, [searchParams]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!query.trim()) return;
        setPage(1);
        setSearchParams({ q: query });
    };

    const loadMore = () => {
        const nextPage = page + 1;
        setPage(nextPage);
        performSearch(query, nextPage);
    };

    const currentQuery = searchParams.get('q');

    return (
        <div className="min-h-screen pt-24 px-4 pb-20 max-w-7xl mx-auto">
            {/* Search bar */}
            <div className="mb-10">
                <h1 className="font-display font-bold text-4xl text-white mb-2">Search Movies</h1>
                <p className="text-white/50 mb-6">Discover from millions of movies in our database</p>
                <form onSubmit={handleSubmit} className="relative max-w-2xl">
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search for a movie title..."
                        className="input-field pl-12 text-lg py-4"
                        autoFocus
                    />
                    <SearchIcon size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
                    <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 btn-primary py-2 text-sm">
                        Search
                    </button>
                </form>
            </div>

            {/* Results */}
            {currentQuery ? (
                <div>
                    {!loading && results.length > 0 && (
                        <p className="text-white/50 text-sm mb-6">
                            Found <span className="text-brand-400 font-semibold">{totalResults.toLocaleString()}</span> results for "{currentQuery}"
                        </p>
                    )}
                    {loading && page === 1 ? (
                        <SkeletonGrid />
                    ) : results.length > 0 ? (
                        <>
                            <MovieGrid movies={results} />
                            {page < totalPages && (
                                <div className="text-center mt-10">
                                    <button onClick={loadMore} disabled={loading} className="btn-ghost px-8 py-3">
                                        {loading ? 'Loading...' : 'Load More'}
                                    </button>
                                </div>
                            )}
                        </>
                    ) : !loading ? (
                        <div className="text-center py-20">
                            <Film size={64} className="text-white/10 mx-auto mb-4" />
                            <h3 className="text-xl font-semibold text-white/60 mb-2">No results found</h3>
                            <p className="text-white/30">Try searching with different keywords</p>
                        </div>
                    ) : null}
                </div>
            ) : (
                <div>
                    <h2 className="section-title">Popular Movies</h2>
                    {loadingPopular ? <SkeletonGrid /> : <MovieGrid movies={popular} />}
                </div>
            )}
        </div>
    );
};

export default Search;
