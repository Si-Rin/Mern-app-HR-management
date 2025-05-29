import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/dashboard/Navbar.jsx';
import Sidebar from '../components/EmployeeDashboard/Sidebar.jsx';
import { ClockIcon, ChartBarIcon, CheckCircleIcon, CalendarIcon, BriefcaseIcon, BellIcon } from '@heroicons/react/outline';

const EmployeeDashboard = () => {
  // Temporary data - replace with real data
  const employeeStats = [
    { title: 'Tasks Completed', value: '28/35', icon: CheckCircleIcon, color: 'bg-green-500' },
    { title: 'Documents to Export', value: '2', icon: BriefcaseIcon, color: 'bg-yellow-500' },
    { title: 'Upcoming Meetings', value: '3', icon: BellIcon, color: 'bg-blue-500' },
    { title: 'Attendance', value: '98%', icon: ClockIcon, color: 'bg-purple-500' },
  ];

  const tasks = [
    { title: 'Project Report', progress: 80, deadline: '2023-10-15' },
    { title: 'Client Presentation', progress: 45, deadline: '2023-10-18' },
    { title: 'Code Review', progress: 90, deadline: '2023-10-12' },
  ];

  const announcements = [
    { title: 'New HR Policies', date: '2023-10-01', department: 'HR' },
    { title: 'System Maintenance', date: '2023-10-05', department: 'IT' },
  ];

  return (
    <div className='flex h-screen bg-gray-100'>
      <Sidebar />
      <div className='flex-1 flex flex-col ml-64'>
        <Navbar />
        
        {/* Main Content */}
        <div className='flex-1 overflow-y-auto p-8'>
          {/* Header */}
          <div className='bg-white rounded-lg p-6 mb-8 shadow-sm'>
            <h1 className='text-2xl font-bold text-gray-800'>Good Morning, Siwar!</h1>
            <div className='flex items-center gap-4 mt-4'>
              <span className='text-sm text-gray-600'>Today is {new Date().toLocaleDateString()}</span>
              <span className='flex items-center text-sm text-blue-600'>
                <ClockIcon className='w-4 h-4 mr-1' />
                9:15 AM
              </span>
            </div>
          </div>

          {/* Stats Grid */}
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8'>
            {employeeStats.map((stat, index) => (
              <div key={index} className='bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow'>
                <div className='flex items-center justify-between'>
                  <div>
                    <p className='text-sm text-gray-500'>{stat.title}</p>
                    <p className='text-2xl font-bold text-gray-800 mt-2'>{stat.value}</p>
                  </div>
                  <div className={`${stat.color} p-3 rounded-full`}>
                    <stat.icon className='w-6 h-6 text-white' />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Main Content Grid */}
          <div className='grid grid-cols-1 lg:grid-cols-3 gap-8'>
            {/* Left Column */}
            <div className='lg:col-span-2'>
              {/* Task Progress */}
              <div className='bg-white p-6 rounded-lg shadow-sm mb-8'>
                <h2 className='text-xl font-semibold text-gray-800 mb-6'>Task Progress</h2>
                <div className='space-y-4'>
                  {tasks.map((task, index) => (
                    <div key={index} className='p-4 border rounded-lg hover:bg-gray-50'>
                      <div className='flex justify-between items-center mb-2'>
                        <h3 className='font-medium text-gray-800'>{task.title}</h3>
                        <span className='text-sm text-gray-500'>Due: {task.deadline}</span>
                      </div>
                      <div className='w-full bg-gray-200 rounded-full h-2'>
                        <div 
                          className='bg-blue-500 h-2 rounded-full' 
                          style={{ width: `${task.progress}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Productivity Chart */}
              <div className='bg-white p-6 rounded-lg shadow-sm'>
                <h2 className='text-xl font-semibold text-gray-800 mb-6'>Productivity Trends</h2>
                <div className='bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center text-gray-500'>
                  Chart Component Here
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className='space-y-8'>
              {/* Calendar */}
              <div className='bg-white p-6 rounded-lg shadow-sm'>
                <h2 className='text-xl font-semibold text-gray-800 mb-6'>Schedule</h2>
                <div className='bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center text-gray-500'>
                  Calendar Widget Here
                </div>
              </div>

              {/* Announcements */}
              <div className='bg-white p-6 rounded-lg shadow-sm'>
                <h2 className='text-xl font-semibold text-gray-800 mb-6'>Company Announcements</h2>
                <div className='space-y-4'>
                  {announcements.map((item, index) => (
                    <div key={index} className='p-4 hover:bg-gray-50 rounded-lg cursor-pointer'>
                      <div className='flex justify-between items-start'>
                        <div>
                          <h3 className='font-medium text-gray-800'>{item.title}</h3>
                          <p className='text-sm text-gray-600 mt-1'>{item.department}</p>
                        </div>
                        <span className='text-sm text-gray-500'>{item.date}</span>
                      </div>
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

export default EmployeeDashboard;