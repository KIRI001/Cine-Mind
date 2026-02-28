import mongoose from 'mongoose';

const watchlistSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        movieId: {
            type: Number,
            required: true,
        },
        title: {
            type: String,
            required: true,
        },
        poster_path: {
            type: String,
            default: null,
        },
        backdrop_path: {
            type: String,
            default: null,
        },
        overview: {
            type: String,
            default: '',
        },
        vote_average: {
            type: Number,
            default: 0,
        },
        release_date: {
            type: String,
            default: '',
        },
        genre_ids: {
            type: [Number],
            default: [],
        },
        addedAt: {
            type: Date,
            default: Date.now,
        },
        watched: {
            type: Boolean,
            default: false,
        },
    },
    { timestamps: true }
);

// Ensure a user can't add the same movie twice
watchlistSchema.index({ user: 1, movieId: 1 }, { unique: true });

const Watchlist = mongoose.model('Watchlist', watchlistSchema);
export default Watchlist;
