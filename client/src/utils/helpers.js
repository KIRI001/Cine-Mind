const IMAGE_BASE = import.meta.env.VITE_TMDB_IMAGE_BASE_URL || 'https://image.tmdb.org/t/p';

export const getImageUrl = (path, size = 'w500') => {
    if (!path) return null;
    return `${IMAGE_BASE}/${size}${path}`;
};

export const getBackdropUrl = (path) => getImageUrl(path, 'w1280');
export const getPosterUrl = (path) => getImageUrl(path, 'w500');
export const getThumbUrl = (path) => getImageUrl(path, 'w185');

export const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
};

export const formatYear = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).getFullYear();
};

export const formatRuntime = (minutes) => {
    if (!minutes) return 'N/A';
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
};

export const formatVote = (vote) => {
    if (!vote) return '0.0';
    return parseFloat(vote).toFixed(1);
};

export const formatCurrency = (amount) => {
    if (!amount) return 'N/A';
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact' }).format(amount);
};

export const MOOD_LIST = [
    { id: 'happy', emoji: '😄', label: 'Happy', color: 'from-yellow-400 to-orange-400', bg: 'bg-yellow-500/10 border-yellow-500/30' },
    { id: 'sad', emoji: '😢', label: 'Sad', color: 'from-blue-400 to-indigo-500', bg: 'bg-blue-500/10 border-blue-500/30' },
    { id: 'excited', emoji: '🤩', label: 'Excited', color: 'from-red-400 to-orange-500', bg: 'bg-red-500/10 border-red-500/30' },
    { id: 'scared', emoji: '😱', label: 'Scared', color: 'from-purple-600 to-gray-800', bg: 'bg-purple-900/20 border-purple-700/30' },
    { id: 'relaxed', emoji: '😌', label: 'Relaxed', color: 'from-green-400 to-teal-400', bg: 'bg-green-500/10 border-green-500/30' },
    { id: 'romantic', emoji: '💕', label: 'Romantic', color: 'from-pink-400 to-rose-500', bg: 'bg-pink-500/10 border-pink-500/30' },
    { id: 'adventurous', emoji: '🌍', label: 'Adventurous', color: 'from-amber-400 to-yellow-500', bg: 'bg-amber-500/10 border-amber-500/30' },
    { id: 'nostalgic', emoji: '🎞️', label: 'Nostalgic', color: 'from-orange-400 to-amber-600', bg: 'bg-orange-500/10 border-orange-500/30' },
];
