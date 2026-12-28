import { useEffect, useState } from 'react';
import api from './api';

export default function useStats() {
    const [stats, setStats] = useState(null);
    const [error, setError] = useState('');
    useEffect(() => {
        api.get('/dashboard')
            .then(({ data }) => setStats(data.stats))
            .catch((e) => setError(e.response?.data?.error || 'Failed to load the dashboard'));
    }, []);
    return { stats, error };
}
