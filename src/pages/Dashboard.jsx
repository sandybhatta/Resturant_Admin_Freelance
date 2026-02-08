import React from 'react';
import GlassCard from '../components/common/GlassCard';
import { DollarSign, ShoppingBag, Users, Clock, CalendarDays, TrendingUp } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { useDashboard } from '../hooks/useDashboard';
import { StatCard, AlertPanel, PopularItemsList, RecentOrdersList } from '../components/features/dashboard/DashboardComponents';

const Dashboard = () => {
    const { stats, loading, dateRange, setDateRange } = useDashboard();

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-in fade-in duration-500 pb-10">
            {/* Header & Filters */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white">Dashboard Overview</h1>
                    <p className="text-gray-400 text-sm">Welcome back to Aurora Admin</p>
                </div>
                
                <div className="flex bg-dark-card p-1 rounded-lg border border-white/10">
                    {['today', 'week', 'month'].map((range) => (
                        <button
                            key={range}
                            onClick={() => setDateRange(range)}
                            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                                dateRange === range 
                                    ? 'bg-primary-500 text-white shadow-lg' 
                                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                            }`}
                        >
                            {range.charAt(0).toUpperCase() + range.slice(1)}
                        </button>
                    ))}
                </div>
            </div>

            {/* Actionable Alerts */}
            <AlertPanel stats={stats} />

            {/* Core Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard 
                    title="Total Revenue" 
                    value={`$${stats.totalRevenue.toLocaleString()}`} 
                    icon={DollarSign} 
                    trend="up"
                    trendValue="+12.5%" // Placeholder trend logic for now
                    color="primary"
                />
                <StatCard 
                    title="Total Orders" 
                    value={stats.totalOrders} 
                    icon={ShoppingBag} 
                    trend="up"
                    trendValue="+5.2%"
                    color="blue"
                />
                <StatCard 
                    title="Reservations" 
                    value={stats.totalReservations} 
                    icon={CalendarDays} 
                    trend="up"
                    trendValue="+8.1%" 
                    color="purple"
                />
                <StatCard 
                    title="Avg Order Value" 
                    value={`$${stats.avgOrderValue.toFixed(2)}`} 
                    icon={TrendingUp} 
                    trend="down" // Placeholder
                    trendValue="-2.4%"
                    color="orange"
                />
            </div>

            {/* Charts & Secondary Stats */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Revenue Chart */}
                <GlassCard className="lg:col-span-2 p-6 min-h-[400px]">
                    <h3 className="text-lg font-bold text-white mb-6">Revenue Analytics (Last 30 Days)</h3>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={stats.salesTrend}>
                                <defs>
                                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.3}/>
                                        <stop offset="95%" stopColor="#D4AF37" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                                <XAxis dataKey="name" stroke="#ffffff50" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="#ffffff50" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                                <Tooltip 
                                    contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #ffffff10', borderRadius: '8px' }}
                                    itemStyle={{ color: '#fff' }}
                                />
                                <Area type="monotone" dataKey="value" stroke="#D4AF37" fillOpacity={1} fill="url(#colorRevenue)" strokeWidth={3} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </GlassCard>

                {/* Popular Items */}
                <div className="lg:col-span-1">
                    <PopularItemsList items={stats.popularItems} />
                </div>
            </div>

            {/* Bottom Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <RecentOrdersList orders={stats.recentOrders} />
                
                {/* We can add another component here, e.g., Recent Reviews or Top Customers */}
                <GlassCard className="p-6">
                     <h3 className="text-lg font-bold text-white mb-6 flex items-center">
                        <Users className="w-5 h-5 mr-2 text-purple-400" />
                        Customer Insights
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-white/5 rounded-xl border border-white/5 text-center">
                            <p className="text-gray-400 text-sm">Active Customers</p>
                            <p className="text-2xl font-bold text-white mt-1">{stats.activeCustomers}</p>
                        </div>
                        <div className="p-4 bg-white/5 rounded-xl border border-white/5 text-center">
                            <p className="text-gray-400 text-sm">Upcoming Events</p>
                            <p className="text-2xl font-bold text-white mt-1">{stats.upcomingEvents}</p>
                        </div>
                         <div className="p-4 bg-white/5 rounded-xl border border-white/5 text-center">
                            <p className="text-gray-400 text-sm">Pending Reviews</p>
                            <p className="text-2xl font-bold text-white mt-1">{stats.pendingReviews}</p>
                        </div>
                         <div className="p-4 bg-white/5 rounded-xl border border-white/5 text-center">
                            <p className="text-gray-400 text-sm">Total Reservations</p>
                            <p className="text-2xl font-bold text-white mt-1">{stats.totalReservations}</p>
                        </div>
                    </div>
                </GlassCard>
            </div>
        </div>
    );
};

export default Dashboard;
