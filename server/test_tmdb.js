import 'dotenv/config';
import axios from 'axios';

const test = async () => {
    try {
        const key = process.env.TMDB_API_KEY?.trim();
        console.log('Testing key:', key?.substring(0, 5) + '...');
        const res = await axios.get('https://api.tmdb.org/3/trending/movie/week', {
            params: { api_key: key }
        });
        console.log('Success! Found', res.data.results.length, 'movies');
    } catch (err) {
        console.error('Error:', err.response?.status, err.response?.data || err.message);
    }
};

test();
