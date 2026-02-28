import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Search, Film, Heart, LogOut, LogIn, Menu, X, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
    const { user, logout, isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [menuOpen, setMenuOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
            setSearchQuery('');
            setMenuOpen(false);
        }
    };

    const navLinks = [
        { to: '/', label: 'Home' },
        { to: '/search', label: 'Search' },
        ...(isAuthenticated ? [{ to: '/watchlist', label: 'Watchlist' }] : []),
    ];

    const isActive = (path) => location.pathname === path;

    return (
        <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 border-b 
            ${scrolled ? 'bg-black/80 backdrop-blur-xl border-white/10 shadow-xl' : 'glass-dark border-transparent'}`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-2 group">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center shadow-lg shadow-brand-500/30 group-hover:shadow-brand-500/50 transition-all duration-300">
                            <Film size={16} className="text-white" />
                        </div>
                        <span className="font-display font-bold text-xl text-gradient">CineMind</span>
                    </Link>

                    {/* Desktop Nav */}
                    <div className="hidden md:flex items-center gap-1">
                        {navLinks.map((link) => (
                            <Link
                                key={link.to}
                                to={link.to}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
                  ${isActive(link.to)
                                        ? 'bg-brand-500/20 text-brand-400'
                                        : 'text-white/70 hover:text-white hover:bg-white/5'
                                    }`}
                            >
                                {link.label}
                            </Link>
                        ))}
                    </div>

                    {/* Search + Auth (Desktop) */}
                    <div className="hidden md:flex items-center gap-3">
                        <form onSubmit={handleSearch} className="relative">
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search movies..."
                                className="bg-dark-800 border border-dark-600 rounded-xl px-4 py-2 pl-9 text-sm text-white placeholder-white/30 focus:outline-none focus:border-brand-500 w-48 focus:w-64 transition-all duration-300"
                            />
                            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
                        </form>

                        {isAuthenticated ? (
                            <div className="flex items-center gap-2">
                                <Link to="/watchlist" className="p-2 rounded-lg hover:bg-white/5 text-white/70 hover:text-brand-400 transition-all">
                                    <Heart size={18} />
                                </Link>
                                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg glass border border-white/10">
                                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center">
                                        <User size={12} className="text-white" />
                                    </div>
                                    <span className="text-sm text-white/80">{user?.username}</span>
                                </div>
                                <button onClick={logout} className="p-2 rounded-lg hover:bg-red-500/10 text-white/50 hover:text-red-400 transition-all">
                                    <LogOut size={18} />
                                </button>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <Link to="/login" className="btn-ghost text-sm py-2 px-4">Log in</Link>
                                <Link to="/signup" className="btn-primary text-sm py-2 px-4">Sign up</Link>
                            </div>
                        )}
                    </div>

                    {/* Mobile menu toggle */}
                    <button className="md:hidden p-2 rounded-lg hover:bg-white/5 text-white/70" onClick={() => setMenuOpen(!menuOpen)}>
                        {menuOpen ? <X size={20} /> : <Menu size={20} />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            {menuOpen && (
                <div className="md:hidden glass-dark border-t border-white/5 px-4 py-4 animate-slide-up">
                    <form onSubmit={handleSearch} className="relative mb-4">
                        <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search movies..." className="input-field pl-9 text-sm" />
                        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
                    </form>
                    <div className="flex flex-col gap-1">
                        {navLinks.map((link) => (
                            <Link key={link.to} to={link.to} onClick={() => setMenuOpen(false)}
                                className={`px-3 py-2 rounded-lg text-sm font-medium ${isActive(link.to) ? 'text-brand-400 bg-brand-500/10' : 'text-white/70'}`}>
                                {link.label}
                            </Link>
                        ))}
                        {isAuthenticated ? (
                            <button onClick={() => { logout(); setMenuOpen(false); }} className="flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 rounded-lg">
                                <LogOut size={15} /> Logout ({user?.username})
                            </button>
                        ) : (
                            <div className="flex gap-2 mt-2">
                                <Link to="/login" onClick={() => setMenuOpen(false)} className="flex-1 btn-ghost text-sm text-center">Login</Link>
                                <Link to="/signup" onClick={() => setMenuOpen(false)} className="flex-1 btn-primary text-sm text-center">Sign up</Link>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </nav>
    );
};

export default Navbar;
