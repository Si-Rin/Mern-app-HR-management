import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/dashboard/Navbar';
import Sidebar from '../components/EmployeeDashboard/Sidebar';

const EmployeeDashboard = () => (
  <div className='flex h-screen bg-gray-100'>
    <Sidebar />
    <div className='flex-1 flex flex-col ml-64'>
      <Navbar />
      <main className='flex-1 overflow-y-auto'>
        <Outlet />
      </main>
    </div>
  </div>
);

export default EmployeeDashboard;
