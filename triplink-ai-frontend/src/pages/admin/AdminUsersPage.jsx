import React, { useEffect, useState, useMemo } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FiCheckCircle, FiXCircle, FiShield, FiUser, FiSearch, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';

const AdminUsersPage = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user: currentUser } = useAuth();

    // Data Grid State
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all'); // all, active, suspended
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 8;

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const response = await api.get('/admin/users');
            setUsers(response.data.data);
        } catch (error) {
            toast.error('Failed to load users');
        } finally {
            setLoading(false);
        }
    };

    const handleToggleStatus = async (userId, currentStatus) => {
        if (!window.confirm(`Are you sure you want to ${currentStatus ? 'suspend' : 'activate'} this user?`)) return;

        try {
            await api.put(`/admin/users/${userId}/toggle-status`);
            toast.success(`User successfully ${currentStatus ? 'suspended' : 'activated'}`);
            setUsers(users.map(u => u._id === userId ? { ...u, isActive: !currentStatus } : u));
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update user status');
        }
    };

    // Filter and Pagination Logic
    const filteredUsers = useMemo(() => {
        return users.filter(user => {
            const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                                  user.email.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesFilter = statusFilter === 'all' ? true 
                                : statusFilter === 'active' ? user.isActive 
                                : !user.isActive;
            return matchesSearch && matchesFilter;
        });
    }, [users, searchTerm, statusFilter]);

    const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedUsers = filteredUsers.slice(startIndex, startIndex + itemsPerPage);

    // Reset page if filter changes
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, statusFilter]);

    if (loading) return <div className="flex justify-center items-center h-full"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div></div>;

    return (
        <div className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-xl shadow-slate-200/50 border border-white overflow-hidden flex flex-col h-[calc(100vh-120px)]">
            
            {/* Header & Controls */}
            <div className="p-6 border-b border-slate-100/50 bg-white/50">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">User Directory</h2>
                        <p className="text-sm text-slate-500 font-medium mt-1">Manage platform access and roles</p>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row items-center gap-3">
                        {/* Filter Tabs */}
                        <div className="flex bg-slate-100/80 backdrop-blur-sm p-1 rounded-xl">
                            {['all', 'active', 'suspended'].map(filter => (
                                <button 
                                    key={filter}
                                    onClick={() => setStatusFilter(filter)}
                                    className={`px-4 py-1.5 rounded-lg text-sm font-semibold capitalize transition-all duration-300 ${
                                        statusFilter === filter 
                                            ? 'bg-white text-indigo-600 shadow-sm' 
                                            : 'text-slate-500 hover:text-slate-700'
                                    }`}
                                >
                                    {filter}
                                </button>
                            ))}
                        </div>

                        {/* Search Bar */}
                        <div className="relative w-full sm:w-64">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <FiSearch className="text-slate-400" />
                            </div>
                            <input 
                                type="text" 
                                placeholder="Search users..." 
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm"
                            />
                        </div>
                    </div>
                </div>
            </div>
            
            {/* Table Area */}
            <div className="flex-1 overflow-x-auto overflow-y-auto">
                <table className="w-full text-left border-collapse">
                    <thead className="sticky top-0 bg-slate-50/90 backdrop-blur-md z-10">
                        <tr className="text-slate-500 text-xs uppercase tracking-wider font-bold">
                            <th className="p-5">User</th>
                            <th className="p-5">Role</th>
                            <th className="p-5">Status</th>
                            <th className="p-5">Joined</th>
                            <th className="p-5 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {paginatedUsers.map((user) => (
                            <tr key={user._id} className="hover:bg-white/80 transition-colors group">
                                <td className="p-5">
                                    <div className="flex items-center space-x-4">
                                        <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center text-indigo-700 font-bold overflow-hidden shadow-inner border border-white">
                                            {user.profilePhoto ? (
                                                <img src={user.profilePhoto} alt={user.name} className="h-full w-full object-cover" />
                                            ) : (
                                                user.name.charAt(0).toUpperCase()
                                            )}
                                        </div>
                                        <div>
                                            <p className="font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">{user.name}</p>
                                            <p className="text-xs text-slate-500 font-medium">{user.email}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="p-5">
                                    <div className="flex items-center space-x-1.5">
                                        {user.role === 'admin' ? (
                                            <><FiShield className="text-amber-500" /><span className="font-bold text-slate-700">Admin</span></>
                                        ) : (
                                            <><FiUser className="text-slate-400" /><span className="font-medium text-slate-600">User</span></>
                                        )}
                                    </div>
                                </td>
                                <td className="p-5">
                                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${
                                        user.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                                    }`}>
                                        <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${user.isActive ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
                                        {user.isActive ? 'Active' : 'Suspended'}
                                    </span>
                                </td>
                                <td className="p-5 text-sm text-slate-500 font-medium">
                                    {new Date(user.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                                </td>
                                <td className="p-5 text-right">
                                    {user._id !== currentUser?._id && (
                                        <button
                                            onClick={() => handleToggleStatus(user._id, user.isActive)}
                                            className={`inline-flex items-center justify-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                                                user.isActive 
                                                    ? 'text-red-600 bg-red-50 hover:bg-red-100 hover:shadow-sm' 
                                                    : 'text-emerald-600 bg-emerald-50 hover:bg-emerald-100 hover:shadow-sm'
                                            }`}
                                        >
                                            {user.isActive ? <><FiXCircle /> <span>Suspend</span></> : <><FiCheckCircle /> <span>Activate</span></>}
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                
                {paginatedUsers.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-16 text-slate-400">
                        <FiSearch className="text-4xl mb-3 text-slate-300" />
                        <p className="font-medium text-slate-500">No users found matching your criteria.</p>
                    </div>
                )}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
                <div className="p-4 border-t border-slate-100/50 bg-white/50 flex items-center justify-between">
                    <p className="text-sm text-slate-500 font-medium">
                        Showing <span className="font-bold text-slate-700">{startIndex + 1}</span> to <span className="font-bold text-slate-700">{Math.min(startIndex + itemsPerPage, filteredUsers.length)}</span> of <span className="font-bold text-slate-700">{filteredUsers.length}</span> results
                    </p>
                    <div className="flex space-x-2">
                        <button 
                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                            className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <FiChevronLeft />
                        </button>
                        
                        <div className="flex items-center space-x-1 px-2">
                            {[...Array(totalPages)].map((_, i) => (
                                <button
                                    key={i}
                                    onClick={() => setCurrentPage(i + 1)}
                                    className={`w-8 h-8 rounded-lg text-sm font-bold transition-all ${
                                        currentPage === i + 1 
                                            ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20' 
                                            : 'text-slate-600 hover:bg-slate-100'
                                    }`}
                                >
                                    {i + 1}
                                </button>
                            ))}
                        </div>

                        <button 
                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                            disabled={currentPage === totalPages}
                            className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <FiChevronRight />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminUsersPage;
