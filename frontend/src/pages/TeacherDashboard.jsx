import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/dashboard/Navbar.jsx';
import Timetable from '../components/TeacherDashboard/TimeTable.jsx';
import Sidebar from '../components/TeacherDashboard/Sidebar.jsx';
import { CalendarIcon, ChartBarIcon, ClipboardListIcon, UsersIcon, BookOpenIcon } from '@heroicons/react/outline';

const TeacherDashboard = () => {
  // Temporary data - replace with real data from your backend
  const stats = [
    { title: 'Total Students', value: '142', icon: UsersIcon, color: 'bg-blue-500' },
    { title: 'Active Courses', value: '3', icon: BookOpenIcon, color: 'bg-green-500' },
    { title: 'Assignments Due', value: '8', icon: ClipboardListIcon, color: 'bg-yellow-500' },
    { title: 'Average Score', value: '48%', icon: ChartBarIcon, color: 'bg-purple-500' },
  ];

  const recentAnnouncements = [
    { title: 'Midterm Schedule', date: '2023-10-15', course: 'Mathematics 101' },
    { title: 'Project Submission', date: '2023-10-12', course: 'Computer Science' },
  ];

  const upcomingEvents = [
    { title: 'Faculty Meeting', time: '3:00 PM', date: '2023-10-10' },
    { title: 'Parent-Teacher Conference', time: '2:00 PM', date: '2023-10-12' },
  ];

  return (
    <div className='flex h-screen bg-gray-100'>
      <Sidebar />
      
      <div className='flex-1 flex flex-col ml-64'>
        <Navbar />
        
        {/* Main Content */}
        <div className='flex-1 overflow-y-auto p-8'>
          {/* Welcome Banner */}
          <div className='bg-white rounded-lg p-6 mb-8 shadow-sm'>
            <h1 className='text-2xl font-bold text-gray-800'>Welcome Back, Professor Sara!</h1>
            <p className='text-gray-600 mt-2'>Here's your daily overview</p>
            <div className='mt-4 text-sm text-blue-600'>Today's Date: {new Date().toLocaleDateString()}</div>
          </div>

          {/* Stats Grid */}
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8'>
            {stats.map((stat, index) => (
              <div key={index} className='bg-white p-6 rounded-lg shadow-sm'>
                <div className='flex items-center justify-between'>
                  <div>
                    <p className='text-sm text-gray-500'>{stat.title}</p>
                    <p className='text-3xl font-bold text-gray-800 mt-2'>{stat.value}</p>
                  </div>
                  <div className={`${stat.color} p-4 rounded-full`}>
                    <stat.icon className='w-6 h-6 text-white' />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <Timetable />

          {/* Main Content Grid */}
          <div className='grid grid-cols-1 lg:grid-cols-3 gap-8'>
            {/* Left Column */}
            <div className='lg:col-span-2'>
              {/* Calendar Section */}
              <div className='bg-white p-6 rounded-lg shadow-sm mb-8'>
                <div className='flex justify-between items-center mb-6'>
                  <h2 className='text-xl font-semibold text-gray-800'>Calendar</h2>
                  <button className='bg-blue-500 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-600'>
                    <CalendarIcon className='w-5 h-5 inline-block mr-2' />
                    Add Event
                  </button>
                </div>
                {/* Calendar Component Placeholder */}
                <div className='bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center text-gray-500'>
                  Calendar Widget Here
                </div>
              </div>

              {/* Progress Chart */}
              <div className='bg-white p-6 rounded-lg shadow-sm'>
                <h2 className='text-xl font-semibold text-gray-800 mb-6'>Student Progress</h2>
                <div className='bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center text-gray-500'>
                  Progress Chart Here
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className='space-y-8'>
              {/* Recent Announcements */}
              <div className='bg-white p-6 rounded-lg shadow-sm'>
                <h2 className='text-xl font-semibold text-gray-800 mb-6'>Recent Announcements</h2>
                <div className='space-y-4'>
                  {recentAnnouncements.map((announcement, index) => (
                    <div key={index} className='p-4 hover:bg-gray-50 rounded-lg cursor-pointer'>
                      <div className='flex justify-between items-start'>
                        <div>
                          <h3 className='font-medium text-gray-800'>{announcement.title}</h3>
                          <p className='text-sm text-gray-600 mt-1'>{announcement.course}</p>
                        </div>
                        <span className='text-sm text-gray-500'>{announcement.date}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <button className='w-full mt-4 text-blue-600 hover:text-blue-700 text-sm font-medium'>
                  View All Announcements →
                </button>
              </div>

              {/* Upcoming Events */}
              <div className='bg-white p-6 rounded-lg shadow-sm'>
                <h2 className='text-xl font-semibold text-gray-800 mb-6'>Upcoming Events</h2>
                <div className='space-y-4'>
                  {upcomingEvents.map((event, index) => (
                    <div key={index} className='flex items-center justify-between p-4 hover:bg-gray-50 rounded-lg'>
                      <div>
                        <h3 className='font-medium text-gray-800'>{event.title}</h3>
                        <p className='text-sm text-gray-500 mt-1'>{event.date} • {event.time}</p>
                      </div>
                      <button className='text-gray-400 hover:text-gray-600'>
                        <svg className='w-5 h-5' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                          <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M15 12a3 3 0 11-6 0 3 3 0 016 0z' />
                          <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M12 14v5m0 0l3-3m-3 3l-3-3' />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <Outlet />
      </div>
    </div>
  );
};

export default TeacherDashboard;