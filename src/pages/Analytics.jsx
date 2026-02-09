import React from 'react';
import { useAnalytics } from '../hooks/useAnalytics';
import { 
    BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, Legend
} from 'recharts';
import { 
    Calendar, TrendingUp, DollarSign, ShoppingBag, Users, Star, 
    Utensils, CalendarDays, Ticket, ArrowUpRight, ArrowDownRight, Loader2
} from 'lucide-react';
import { format, subDays, startOfMonth, startOfYear } from 'date-fns';
import Button from '../components/common/Button';

// Utility for formatting currency
const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
};

const KPICard = ({ title, value, subtext, icon: Icon, color }) => (
    <div className="bg-dark-card border border-white/5 p-5 rounded-2xl flex items-start justify-between hover:border-white/10 transition-colors group">
        <div>
            <p className="text-gray-400 text-sm font-medium mb-1">{title}</p>
            <h3 className="text-2xl font-bold text-white mb-2">{value}</h3>
            {subtext && (
                 <p className="text-xs flex items-center gap-1 text-emerald-400">
                    <ArrowUpRight size={14} /> {subtext}
                </p>
            )}
        </div>
        <div className={`p-3 rounded-xl bg-${color}-500/10 text-${color}-500 group-hover:scale-110 transition-transform`}>
            <Icon size={22} />
        </div>
    </div>
);

const Analytics = () => {
    const { loading, error, data, dateRange, setDateRange, refresh } = useAnalytics();

    const handleQuickRange = (rangeType) => {
        const now = new Date();
        let start, end = now;
        let label = '';

        switch(rangeType) {
            case '7days':
                start = subDays(now, 7);
                label = 'Last 7 Days';
                break;
            case '30days':
                start = subDays(now, 30);
                label = 'Last 30 Days';
                break;
            case 'month':
                start = startOfMonth(now);
                label = 'This Month';
                break;
            case 'year':
                start = startOfYear(now);
                label = 'This Year';
                break;
            default:
                start = startOfMonth(now);
                label = 'This Month';
        }
        setDateRange({ startDate: start, endDate: end, label });
    };

    if (error) return <div className="p-10 text-center text-red-400">Error loading analytics: {error}</div>;

    const COLORS = ['#10B981', '#3B82F6', '#F59E0B', '#EF4444'];

    // --- Export Functions ---
    const downloadCSV = (data, filename) => {
        const headers = Object.keys(data[0]);
        const csvContent = [
            headers.join(','),
            ...data.map(row => headers.map(fieldName => {
                const value = row[fieldName] !== undefined && row[fieldName] !== null ? row[fieldName] : '';
                return JSON.stringify(value); // Handles commas and quotes
            }).join(','))
        ].join('\r\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleExportCustomers = () => {
        if (!data.customers?.allCustomers?.length) return;
        const csvData = data.customers.allCustomers.map(c => ({
            Name: c.name,
            Email: c.email,
            Phone: c.phone,
            Orders: c.orders,
            TotalSpent: c.spent.toFixed(2),
            AOV: c.aov.toFixed(2),
            LastOrder: c.lastOrder ? format(new Date(c.lastOrder), 'yyyy-MM-dd') : '-'
        }));
        downloadCSV(csvData, `customers_${format(new Date(), 'yyyy-MM-dd')}.csv`);
    };

    const handleExportMenu = () => {
         if (!data.menu?.allItems?.length) return;
         const csvData = data.menu.allItems.map(i => ({
             ItemName: i.name,
             Category: i.category,
             QuantitySold: i.quantity,
             Revenue: i.revenue.toFixed(2)
         }));
         downloadCSV(csvData, `menu_performance_${format(new Date(), 'yyyy-MM-dd')}.csv`);
    };

    const handleExportReport = () => {
        // Create a summary report
        const summary = [
            { Metric: 'Total Revenue', Value: data.kpi.totalRevenue.toFixed(2) },
            { Metric: 'Total Orders', Value: data.kpi.totalOrders },
            { Metric: 'Avg Order Value', Value: data.kpi.avgOrderValue.toFixed(2) },
            { Metric: 'Total Reservations', Value: data.kpi.totalReservations },
            { Metric: 'Total Reviews', Value: data.kpi.totalReviews },
            { Metric: 'Avg Rating', Value: data.kpi.avgRating.toFixed(1) },
            { Metric: 'Date Range Start', Value: format(dateRange.startDate, 'yyyy-MM-dd') },
            { Metric: 'Date Range End', Value: format(dateRange.endDate, 'yyyy-MM-dd') },
        ];
        downloadCSV(summary, `analytics_report_${format(new Date(), 'yyyy-MM-dd')}.csv`);
    };

    return (
        <div className="space-y-8 pb-10">
            {/* Header & Filters */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Analytics Overview</h1>
                    <p className="text-gray-400">
                        Performance metrics for <span className="text-white font-bold">{dateRange.label}</span>
                        <span className="text-xs ml-2 opacity-50">({format(dateRange.startDate, 'MMM d')} - {format(dateRange.endDate, 'MMM d, yyyy')})</span>
                    </p>
                </div>
                <div className="flex flex-wrap gap-2 bg-dark-card p-1 rounded-xl border border-white/5">
                    {['7days', '30days', 'month', 'year'].map((type) => (
                        <button 
                            key={type}
                            onClick={() => handleQuickRange(type)}
                            className="px-4 py-2 text-sm font-medium text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-all"
                        >
                            {type === '7days' ? '7D' : type === '30days' ? '30D' : type === 'month' ? 'Month' : 'Year'}
                        </button>
                    ))}
                    <button onClick={refresh} className="p-2 text-primary-400 hover:bg-primary-500/10 rounded-lg">
                        <TrendingUp size={18} />
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="h-96 flex items-center justify-center">
                    <Loader2 className="w-10 h-10 text-primary-500 animate-spin" />
                </div>
            ) : (
                <>
                    {/* KPI Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <KPICard 
                            title="Total Revenue" 
                            value={formatCurrency(data.kpi.totalRevenue)} 
                            icon={DollarSign} 
                            color="emerald"
                            subtext="Gross income"
                        />
                        <KPICard 
                            title="Total Orders" 
                            value={data.kpi.totalOrders} 
                            icon={ShoppingBag} 
                            color="blue"
                            subtext={`${Math.round(data.kpi.avgOrderValue || 0)} AOV`} 
                        />
                         <KPICard 
                            title="Total Reservations" 
                            value={data.kpi.totalReservations} 
                            icon={CalendarDays} 
                            color="purple"
                            subtext="Confirmed bookings"
                        />
                        <KPICard 
                            title="Avg Rating" 
                            value={data.kpi.avgRating?.toFixed(1) || '0.0'} 
                            icon={Star} 
                            color="yellow"
                            subtext={`${data.kpi.totalReviews} reviews`}
                        />
                    </div>

                    {/* Main Charts Row */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Revenue Trend */}
                        <div className="lg:col-span-2 bg-dark-card border border-white/5 p-6 rounded-2xl min-w-0">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-lg font-bold text-white">Revenue & Orders Trend</h3>
                                <div className="flex gap-2">
                                     <button className="text-xs bg-white/5 hover:bg-white/10 px-2 py-1 rounded text-gray-300">Revenue</button>
                                     <button className="text-xs bg-white/5 hover:bg-white/10 px-2 py-1 rounded text-gray-300">Orders</button>
                                </div>
                            </div>
                            <div className="h-[300px] w-full min-w-0">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={data.charts.revenueTrend}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                                        <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                                        <YAxis yAxisId="left" stroke="#10B981" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `$${val}`} />
                                        <YAxis yAxisId="right" orientation="right" stroke="#3B82F6" fontSize={12} tickLine={false} axisLine={false} />
                                        <Tooltip 
                                            contentStyle={{ backgroundColor: '#1E293B', borderColor: '#334155', color: '#fff' }}
                                            itemStyle={{ color: '#fff' }}
                                        />
                                        <Line yAxisId="left" type="monotone" dataKey="revenue" stroke="#10B981" strokeWidth={3} dot={{r: 4, fill: '#10B981'}} activeDot={{r: 6}} name="Revenue" />
                                        <Line yAxisId="right" type="monotone" dataKey="orders" stroke="#3B82F6" strokeWidth={3} dot={{r: 4, fill: '#3B82F6'}} activeDot={{r: 6}} name="Orders" />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Delivery Split */}
                        <div className="bg-dark-card border border-white/5 p-6 rounded-2xl min-w-0">
                            <h3 className="text-lg font-bold text-white mb-6">Order Type Split</h3>
                            <div className="h-[300px] w-full flex items-center justify-center min-w-0">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={data.charts.deliverySplit}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={80}
                                            paddingAngle={5}
                                            dataKey="value"
                                        >
                                            {data.charts.deliverySplit.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip contentStyle={{ backgroundColor: '#1E293B', borderColor: '#334155', borderRadius: '8px' }} />
                                        <Legend verticalAlign="bottom" height={36} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>

                    {/* Detailed Customer Insights */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <KPICard title="New Customers" value={data.customers.newCount || 0} icon={Users} color="blue" subtext="Joined this period" />
                        <KPICard title="Returning" value={data.customers.returningCount || 0} icon={Users} color="purple" subtext="> 1 Order" />
                        <KPICard title="Top Spenders" value={data.customers.highValueCount || 0} icon={DollarSign} color="emerald" subtext="Top 10%" />
                         <KPICard title="One-time" value={data.customers.oneTimeCount || 0} icon={Users} color="gray" subtext="1 Order only" />
                    </div>

                    {/* Insights & Lists */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        
                        {/* Top Menu Items */}
                        <div className="bg-dark-card border border-white/5 p-6 rounded-2xl">
                            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                                <Utensils className="text-primary-500" size={20} /> Top Menu Items
                            </h3>
                            <div className="space-y-4">
                                {data.menu.topItems?.map((item, i) => (
                                    <div key={i} className="flex justify-between items-center p-3 bg-white/5 rounded-xl border border-white/5">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-dark-bg flex items-center justify-center text-xs font-bold text-gray-400">
                                                #{i+1}
                                            </div>
                                            <div>
                                                <p className="text-white font-medium">{item.name}</p>
                                                <p className="text-xs text-gray-500">{item.category}</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-emerald-400 font-bold">{formatCurrency(item.revenue)}</p>
                                            <p className="text-xs text-gray-500">{item.quantity} sold</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Business Insights */}
                        <div className="bg-dark-card border border-white/5 p-6 rounded-2xl">
                            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                                <TrendingUp className="text-blue-500" size={20} /> AI Business Insights
                            </h3>
                            <div className="space-y-3">
                                {data.insights?.map((insight, i) => (
                                    <div key={i} className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-xl text-blue-200 text-sm flex gap-3">
                                        <span className="text-xl">💡</span>
                                        <p>{insight}</p>
                                    </div>
                                ))}
                                {data.insights.length === 0 && <p className="text-gray-500 italic">Not enough data for insights.</p>}
                            </div>

                             <h3 className="text-lg font-bold text-white mt-8 mb-4 flex items-center gap-2">
                                <Ticket className="text-yellow-500" size={20} /> Top Coupons
                            </h3>
                            <div className="space-y-2">
                                {data.coupons.topCoupons?.slice(0,3).map((c, i) => (
                                    <div key={i} className="flex justify-between text-sm p-2 border-b border-white/5 last:border-0">
                                        <span className="font-mono text-yellow-500">{c.code}</span>
                                        <span className="text-gray-400">{c.count} used</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Export Tools */}
                    <div className="flex flex-wrap gap-4 pt-4 border-t border-white/5">
                        <Button variant="outline" onClick={handleExportCustomers}>Export Customers CSV</Button>
                        <Button variant="outline" onClick={handleExportMenu}>Export Menu CSV</Button>
                        <Button variant="outline" onClick={handleExportReport}>Export Full Report</Button>
                    </div>
                </>
            )}
        </div>
    );
};

export default Analytics;
