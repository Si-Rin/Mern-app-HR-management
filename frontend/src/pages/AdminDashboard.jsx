import React from 'react';
import AdminSidebar from '../components/dashboard/AdminSidebar';
import Navbar from '../components/dashboard/Navbar';
import { Outlet } from 'react-router-dom';

const AdminDashboard = () => {
    
    return (
        <div className='flex h-screen bg-gray-100'>
            <AdminSidebar/>
            <div className='flex-1 flex flex-col ml-64'>
                <Navbar/>
                <main className="flex-1 overflow-y-auto p-6">
                    <Outlet/>
                </main>
            </div>
        </div>
    );
};

export default AdminDashboard;