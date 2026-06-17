import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';
import { FiUsers, FiMap, FiActivity, FiShield } from 'react-icons/fi';
import toast from 'react-hot-toast';

const CountUp = ({ end, duration = 1500 }) => {
    const [count, setCount] = useState(0);
    useEffect(() => {
        let startTime = null;
        const animate = (currentTime) => {
            if (!startTime) startTime = currentTime;
            const progress = Math.min((currentTime - startTime) / duration, 1);
            const easeOut = progress * (2 - progress);
            setCount(Math.floor(easeOut * end));
            if (progress < 1) requestAnimationFrame(animate);
        };
        requestAnimationFrame(animate);
    }, [end, duration]);
    return <span>{count}</span>;
};

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-white/90 backdrop-blur-md border border-white/20 shadow-xl rounded-xl p-3">
                <p className="text-sm font-bold text-slate-800 mb-1">{label}</p>
                {payload.map((entry, index) => (
                    <p key={`item-${index}`} className="text-sm font-medium" style={{ color: entry.color || entry.payload.fill || '#4f46e5' }}>
                        {entry.name}: {entry.value}
                    </p>
                ))}
            </div>
        );
    }
    return null;
};

const MOCK_EVENTS = [
    { type: 'trip', message: 'Ali generated a trip to Lahore', icon: '📍', color: 'bg-blue-500/10 text-blue-600' },
    { type: 'user', message: 'New user registered: Sara', icon: '👤', color: 'bg-emerald-500/10 text-emerald-600' },
    { type: 'match', message: 'Companion match in Islamabad', icon: '🤝', color: 'bg-purple-500/10 text-purple-600' },
    { type: 'trip', message: 'Zain generated an AI routing to Hunza', icon: '🗺️', color: 'bg-blue-500/10 text-blue-600' },
    { type: 'transit', message: 'InDrive ride-share successfully booked', icon: '🚗', color: 'bg-green-500/10 text-green-600' },
    { type: 'ai', message: 'OpenAI generation request completed', icon: '🧠', color: 'bg-indigo-500/10 text-indigo-600' },
];

const SimulatedFeed = () => {
    const [events, setEvents] = useState([{ ...MOCK_EVENTS[0], id: 1 }, { ...MOCK_EVENTS[1], id: 2 }]);

    useEffect(() => {
        const interval = setInterval(() => {
            const newEvent = { ...MOCK_EVENTS[Math.floor(Math.random() * MOCK_EVENTS.length)], id: Date.now() };
            setEvents(prev => [newEvent, ...prev].slice(0, 7));
        }, 4000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-xl shadow-slate-200/50 border border-white p-6 h-full flex flex-col">
            <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse mr-3 shadow-[0_0_8px_rgba(16,185,129,0.8)]"></span>
                Live System Feed
            </h3>
            <div className="flex-1 overflow-hidden relative">
                <div className="space-y-5">
                    {events.map((ev) => (
                        <div key={ev.id} className="flex items-start space-x-4 animate-[fadeIn_0.5s_ease-out]">
                            <div className={`p-2.5 rounded-2xl ${ev.color} flex-shrink-0 shadow-sm`}>{ev.icon}</div>
                            <div>
                                <p className="text-sm font-semibold text-slate-700">{ev.message}</p>
                                <p className="text-xs text-slate-400 font-medium mt-0.5">Just now</p>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="absolute bottom-0 left-0 w-full h-16 bg-gradient-to-t from-[#f8fafc] to-transparent pointer-events-none"></div>
            </div>
            {/* Inline keyframes for standard tailwind without plugin */}
            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(-10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
};

const AdminDashboardPage = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    const COLORS = ['#4f46e5', '#0ea5e9']; // Indigo and Sky Blue

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await api.get('/admin/stats');
                setStats(response.data.data);
            } catch (error) {
                toast.error('Failed to load dashboard stats');
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (loading) return <div className="flex justify-center items-center h-full"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div></div>;
    if (!stats) return <div className="text-center text-slate-500 mt-10">No data available</div>;

    // Convert BarChart data to AreaChart data format
    const areaData = stats.usersByStatus.map(item => ({
        name: item.name,
        Users: item.value
    }));

    return (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            {/* Main Content Area */}
            <div className="xl:col-span-2 space-y-8">
                
                {/* Stat Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-lg shadow-slate-200/50 border border-white p-6 flex items-center space-x-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-500/10 group">
                        <div className="p-4 rounded-2xl bg-indigo-500/10 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors duration-300">
                            <FiUsers className="text-2xl" />
                        </div>
                        <div>
                            <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Total Users</p>
                            <p className="text-3xl font-extrabold text-slate-800"><CountUp end={stats.totalUsers} /></p>
                        </div>
                    </div>
                    
                    <div className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-lg shadow-slate-200/50 border border-white p-6 flex items-center space-x-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-emerald-500/10 group">
                        <div className="p-4 rounded-2xl bg-emerald-500/10 text-emerald-600 group-hover:bg-emerald-500 group-hover:text-white transition-colors duration-300">
                            <FiActivity className="text-2xl" />
                        </div>
                        <div>
                            <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Active Users</p>
                            <p className="text-3xl font-extrabold text-slate-800"><CountUp end={stats.activeUsers} /></p>
                        </div>
                    </div>

                    <div className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-lg shadow-slate-200/50 border border-white p-6 flex items-center space-x-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-500/10 group">
                        <div className="p-4 rounded-2xl bg-blue-500/10 text-blue-600 group-hover:bg-blue-500 group-hover:text-white transition-colors duration-300">
                            <FiMap className="text-2xl" />
                        </div>
                        <div>
                            <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Trips Planned</p>
                            <p className="text-3xl font-extrabold text-slate-800"><CountUp end={stats.totalTrips} /></p>
                        </div>
                    </div>

                    <div className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-lg shadow-slate-200/50 border border-white p-6 flex items-center space-x-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-amber-500/10 group">
                        <div className="p-4 rounded-2xl bg-amber-500/10 text-amber-600 group-hover:bg-amber-500 group-hover:text-white transition-colors duration-300">
                            <FiShield className="text-2xl" />
                        </div>
                        <div>
                            <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Admins</p>
                            <p className="text-3xl font-extrabold text-slate-800">
                                <CountUp end={stats.usersByRole.find(r => r.name === 'Admins')?.value || 0} />
                            </p>
                        </div>
                    </div>
                </div>

                {/* Charts Area */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    
                    {/* User Roles Chart */}
                    <div className="bg-white/70 backdrop-blur-xl p-6 rounded-3xl shadow-lg shadow-slate-200/50 border border-white">
                        <h3 className="text-lg font-bold text-slate-800 mb-6">Audience Split</h3>
                        <div className="h-64 relative">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={stats.usersByRole}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={70}
                                        outerRadius={90}
                                        paddingAngle={8}
                                        dataKey="value"
                                        stroke="none"
                                        cornerRadius={10}
                                    >
                                        {stats.usersByRole.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip content={<CustomTooltip />} />
                                    <Legend iconType="circle" wrapperStyle={{ fontSize: '14px', fontWeight: '600', color: '#475569' }}/>
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Area Chart instead of basic Bar Chart */}
                    <div className="bg-white/70 backdrop-blur-xl p-6 rounded-3xl shadow-lg shadow-slate-200/50 border border-white">
                        <h3 className="text-lg font-bold text-slate-800 mb-6">User Retention</h3>
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={areaData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.4}/>
                                            <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12, fontWeight: 600}} dy={10} />
                                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Area type="monotone" dataKey="Users" stroke="#4f46e5" strokeWidth={4} fillOpacity={1} fill="url(#colorUsers)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            </div>

            {/* Sidebar Feed Area */}
            <div className="xl:col-span-1 h-[600px] xl:h-auto">
                <SimulatedFeed />
            </div>
        </div>
    );
};

export default AdminDashboardPage;
