import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Users, GraduationCap, Briefcase } from 'lucide-react';
import DashboardCard from './DashboardCard';
import AttendanceSummaryChart from './AttendanceSummaryChart';
import useStats from '../../utils/useStats';

const Dashboard = () => {
  const { stats, error } = useStats();
  if (error) return <p className="text-red-500">{error}</p>;
  if (!stats) return <p>Loading...</p>;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <DashboardCard icon={<Calendar className="h-6 w-6 text-white" />} title="Present Today" value={`${stats.attendance.present}/${stats.employees}`} />
        <DashboardCard icon={<Briefcase className="h-6 w-6 text-white" />} title="Pending Leaves" value={String(stats.pending)} />
        <DashboardCard icon={<Users className="h-6 w-6 text-white" />} title="Employees" value={String(stats.employees)} />
        <DashboardCard icon={<GraduationCap className="h-6 w-6 text-white" />} title="Teachers" value={String(stats.teachers)} />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg">
          <h3 className="text-lg font-semibold mb-4">Attendance Today</h3>
          <AttendanceSummaryChart data={stats.attendance} />
        </div>
        <div className="bg-white p-6 rounded-lg">
          <h3 className="text-lg font-semibold mb-4">Pending Leave Requests</h3>
          {stats.recentLeaves.length === 0 && <p>No pending requests.</p>}
          {stats.recentLeaves.map((l) => (
            <Link key={l._id} to={`/admin-dashboard/leaves/${l._id}`} className="block p-3 mb-2 bg-gray-50 rounded-lg">
              <p className="font-medium">{l.name} - {l.type}</p>
              <p className="text-sm text-gray-500">
                {new Date(l.startDate).toLocaleDateString()} to {new Date(l.endDate).toLocaleDateString()}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
