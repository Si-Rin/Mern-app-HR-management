import React from 'react';
import { useAuth } from '../../context/authContext';
import useStats from '../../utils/useStats';
import Timetable from '../TeacherDashboard/TimeTable';

const MySummary = () => {
    const { user } = useAuth();
    const { stats, error } = useStats();
    if (error) return <p className="p-6 text-red-500">{error}</p>;
    if (!stats) return <p className="p-6">Loading...</p>;

    const cards = [
        ['Pending leaves', stats.pending],
        ['Approved leaves', stats.approved],
        user.role === 'teacher'
            ? ['Department courses', stats.courses ?? 0]
            : ['Last net salary', stats.lastNetSalary ?? '-'],
    ];
    return (
        <div className="p-6 space-y-6">
            <h1 className="text-2xl font-bold">Welcome back, {user.name}</h1>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {cards.map(([title, value]) => (
                    <div key={title} className="bg-white p-6 rounded-lg shadow-sm">
                        <p className="text-sm text-gray-500">{title}</p>
                        <p className="text-2xl font-bold">{value}</p>
                    </div>
                ))}
            </div>
            {user.role === 'teacher' && <Timetable id={user._id} />}
        </div>
    );
};

export default MySummary;
