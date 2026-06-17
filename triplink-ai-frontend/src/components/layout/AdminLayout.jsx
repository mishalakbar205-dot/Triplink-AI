import React from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FiUsers, FiPieChart, FiLogOut, FiHome } from 'react-icons/fi';

const AdminLayout = () => {
    const { logoutContext, user } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

    const handleLogout = () => {
        logoutContext();
        navigate('/login');
    };

    const isActive = (path) => {
        return location.pathname === path 
            ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 shadow-lg shadow-indigo-500/30 text-white' 
            : 'text-indigo-200 hover:bg-white/10 hover:text-white';
    };

    return (
        <div className="flex h-screen font-sans selection:bg-indigo-500/30 relative bg-slate-50 overflow-hidden">
            {/* Premium Animated Aurora/Mesh Background */}
            <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-500/30 blur-[120px] mix-blend-multiply animate-[pulse_8s_ease-in-out_infinite]"></div>
                <div className="absolute top-[20%] right-[-10%] w-[40%] h-[50%] rounded-full bg-purple-500/20 blur-[120px] mix-blend-multiply animate-[pulse_10s_ease-in-out_infinite] delay-700"></div>
                <div className="absolute bottom-[-20%] left-[20%] w-[50%] h-[50%] rounded-full bg-sky-400/30 blur-[120px] mix-blend-multiply animate-[pulse_12s_ease-in-out_infinite] delay-1000"></div>
            </div>

            {/* Admin Sidebar */}
            <div className="w-72 bg-gradient-to-b from-slate-900 to-indigo-950 text-white flex flex-col shadow-2xl relative z-20">
                <div className="p-6 border-b border-white/10 flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center font-bold text-xl shadow-lg shadow-indigo-500/20">
                        T
                    </div>
                    <div>
                        <span className="text-xl font-bold tracking-wider block">TripLink AI</span>
                        <span className="text-xs text-indigo-300 font-medium tracking-widest uppercase">Admin Panel</span>
                    </div>
                </div>

                <div className="flex-1 py-6 px-4 space-y-2">
                    <Link to="/admin" className={`flex items-center space-x-3 p-3 rounded-lg transition-colors ${isActive('/admin')}`}>
                        <FiPieChart className="text-xl" />
                        <span className="font-medium">Dashboard</span>
                    </Link>
                    <Link to="/admin/users" className={`flex items-center space-x-3 p-3 rounded-lg transition-colors ${isActive('/admin/users')}`}>
                        <FiUsers className="text-xl" />
                        <span className="font-medium">Manage Users</span>
                    </Link>
                </div>

                <div className="p-4 border-t border-white/10 space-y-2 bg-black/10">
                    <div className="p-3 text-sm text-indigo-200 mb-2">
                        Logged in as <br/><span className="font-bold text-white">{user?.name || 'Admin'}</span>
                    </div>
                    <button onClick={handleLogout} className="flex w-full items-center space-x-3 p-3 rounded-lg transition-colors text-red-200 hover:bg-red-500 hover:text-white">
                        <FiLogOut className="text-xl" />
                        <span className="font-medium">Logout</span>
                    </button>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col overflow-hidden relative">
                {/* Decorative background gradient blobs */}
                <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-indigo-500/5 to-transparent pointer-events-none -z-10"></div>
                
                <header className="bg-white/70 backdrop-blur-md border-b border-slate-200/50 shadow-sm z-10 p-5 flex justify-between items-center sticky top-0">
                    <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
                        {location.pathname === '/admin' ? 'Dashboard Overview' : 'User Management'}
                    </h1>
                </header>
                
                <main className="flex-1 overflow-x-hidden overflow-y-auto p-6 md:p-8">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default AdminLayout;
