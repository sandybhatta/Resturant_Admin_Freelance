import React from 'react';
import GlassCard from '../../common/GlassCard';
import { TrendingUp, TrendingDown, ChevronRight, AlertCircle, Clock, MessageSquare, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import StatusBadge from '../../common/StatusBadge';

// --- Stat Card ---
export const StatCard = ({ title, value, icon: Icon, trend, trendValue, color = "primary" }) => {
    const isPositive = trend === 'up';
    const trendColor = isPositive ? 'text-green-400' : 'text-red-400';
    const trendBg = isPositive ? 'bg-green-400/10' : 'bg-red-400/10';
    const TrendIcon = isPositive ? TrendingUp : TrendingDown;

    const colorClasses = {
        primary: 'text-primary-500 bg-primary-500/10',
        blue: 'text-blue-500 bg-blue-500/10',
        purple: 'text-purple-500 bg-purple-500/10',
        orange: 'text-orange-500 bg-orange-500/10',
        pink: 'text-pink-500 bg-pink-500/10',
    };

    return (
        <GlassCard className="p-6 relative overflow-hidden group hover:border-white/20 transition-all duration-300">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity transform group-hover:scale-110 duration-500">
                <Icon className="w-24 h-24" />
            </div>
            <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                    <div className={`p-3 rounded-xl ${colorClasses[color]}`}>
                        <Icon className="w-6 h-6" />
                    </div>
                    {trendValue && (
                        <div className={`flex items-center px-2 py-1 rounded-lg text-xs font-medium ${trendColor} ${trendBg}`}>
                            <TrendIcon className="w-3 h-3 mr-1" />
                            {trendValue}
                        </div>
                    )}
                </div>
                <h3 className="text-gray-400 text-sm font-medium uppercase tracking-wider">{title}</h3>
                <p className="text-3xl font-bold text-white mt-1">{value}</p>
            </div>
        </GlassCard>
    );
};

// --- Alert Panel ---
export const AlertPanel = ({ stats }) => {
    const alerts = [
        { 
            condition: stats.pendingOrders > 0, 
            message: `${stats.pendingOrders} pending orders`, 
            type: 'warning', 
            icon: Clock,
            link: '/admin/orders'
        },
        { 
            condition: stats.pendingReservations > 0, 
            message: `${stats.pendingReservations} pending reservations`, 
            type: 'warning', 
            icon: Calendar,
            link: '/admin/reservations'
        },
        { 
            condition: stats.unreadMessages > 0, 
            message: `${stats.unreadMessages} new messages`, 
            type: 'danger', 
            icon: MessageSquare,
            link: '/admin/contact-messages'
        },
        { 
            condition: stats.pendingReviews > 0, 
            message: `${stats.pendingReviews} reviews awaiting approval`, 
            type: 'danger', 
            icon: AlertCircle,
            link: '/admin/reviews'
        }
    ].filter(a => a.condition);

    if (alerts.length === 0) return null;

    return (
        <GlassCard className="p-4 border-l-4 border-l-yellow-500 bg-yellow-500/5 mb-6">
            <h3 className="text-sm font-bold text-yellow-500 uppercase tracking-widest mb-3 flex items-center">
                <AlertCircle className="w-4 h-4 mr-2" />
                Action Needed
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {alerts.map((alert, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors border border-white/5 cursor-pointer">
                        <div className="flex items-center gap-3">
                            <div className={`p-1.5 rounded-full ${alert.type === 'danger' ? 'bg-red-500/20 text-red-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                                <alert.icon className="w-4 h-4" />
                            </div>
                            <span className="text-sm font-medium text-white">{alert.message}</span>
                        </div>
                        <ChevronRight className="w-4 h-4 text-gray-500" />
                    </div>
                ))}
            </div>
        </GlassCard>
    );
};

// --- Popular Items List ---
export const PopularItemsList = ({ items = [] }) => (
    <GlassCard className="p-6 h-full">
        <h3 className="text-lg font-bold text-white mb-6 flex items-center">
            <TrendingUp className="w-5 h-5 mr-2 text-primary-400" />
            Popular Items
        </h3>
        <div className="space-y-4">
            {items && items.length > 0 ? (
                items.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2 rounded-lg hover:bg-white/5 transition-colors">
                        <div className="flex items-center gap-3">
                            <span className="text-xl font-bold text-white/10 w-6">#{idx + 1}</span>
                            <span className="text-white font-medium">{item.name}</span>
                        </div>
                        <span className="text-primary-400 font-bold bg-primary-500/10 px-2 py-1 rounded text-sm">
                            {item.count} sold
                        </span>
                    </div>
                ))
            ) : (
                <p className="text-gray-500 text-sm py-4 text-center">No sales data yet.</p>
            )}
        </div>
    </GlassCard>
);

// --- Recent Activity (Orders) ---
export const RecentOrdersList = ({ orders = [] }) => (
    <GlassCard className="p-6 h-full">
         <h3 className="text-lg font-bold text-white mb-6 flex items-center">
            <Clock className="w-5 h-5 mr-2 text-blue-400" />
            Recent Orders
        </h3>
        <div className="space-y-4">
            {orders && orders.length > 0 ? (
                orders.map((order) => (
                    <div key={order.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-white/5 transition-colors border border-transparent hover:border-white/5 group bg-white/5">
                        <div className="flex flex-col">
                             <div className="flex items-center gap-2">
                                <span className="text-white font-medium truncate w-32 sm:w-auto">#{order.id.slice(0, 8)}</span>
                                <span className="text-xs text-gray-500 ml-2 hidden sm:inline">{format(new Date(order.created_at), 'MMM d, h:mm a')}</span>
                             </div>
                             <span className="text-xs text-gray-400 sm:hidden">{format(new Date(order.created_at), 'MMM d, h:mm a')}</span>
                        </div>
                        <div className="text-right flex items-center gap-3">
                            <span className="text-white font-bold">${order.total_amount}</span>
                            <StatusBadge status={order.status} />
                        </div>
                    </div>
                ))
            ) : (
                <p className="text-gray-500 text-center py-4">No recent orders</p>
            )}
        </div>
    </GlassCard>
);
