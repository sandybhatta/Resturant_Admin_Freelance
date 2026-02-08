import React from 'react';
import { Users, UserPlus, Star, DollarSign, UserMinus, ShoppingBag } from 'lucide-react';
import GlassCard from '../../common/GlassCard';
import { motion } from 'framer-motion';

const StatCard = ({ title, value, icon: Icon, color, trend, index }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.1 }}
    >
        <GlassCard className="p-5 relative overflow-hidden group hover:bg-white/5 transition-all duration-300 border-white/5">
            <div className="flex items-start justify-between mb-4">
                <div className={`p-3 rounded-xl ${color.replace('text-', 'bg-').replace('500', '500/10')} ${color}`}>
                    <Icon className="w-6 h-6" />
                </div>
                {trend && (
                    <div className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${trend > 0 ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                        {trend > 0 ? '+' : ''}{trend}%
                    </div>
                )}
            </div>
            
            <div>
                <p className="text-gray-400 text-sm font-medium mb-1">{title}</p>
                <h3 className="text-2xl font-bold text-white tracking-tight">{value}</h3>
            </div>
        </GlassCard>
    </motion.div>
);

const CustomerStatsCards = ({ customers }) => {
    // Analytics Logic... (same as before)
    const totalCustomers = customers.length;
    
    // ... logic remains ...
    const newCustomers = customers.filter(c => {
        const joinDate = new Date(c.joined_at);
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        return joinDate >= thirtyDaysAgo;
    }).length;

    const returningCustomers = customers.filter(c => c.total_orders >= 2).length;
    const vipCustomers = customers.filter(c => c.total_spend > 5000).length;
    
    const lostCustomers = customers.filter(c => {
        if (!c.last_activity_date) return true;
        const lastActivity = new Date(c.last_activity_date);
        const sixtyDaysAgo = new Date();
        sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);
        return lastActivity < sixtyDaysAgo;
    }).length;

    const totalSpend = customers.reduce((sum, c) => sum + (c.total_spend || 0), 0);
    const avgLifetimeValue = totalCustomers ? (totalSpend / totalCustomers).toFixed(0) : '0';

    return (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
            <StatCard 
                title="Total Customers" 
                value={totalCustomers} 
                icon={Users} 
                color="text-blue-500" 
                index={0}
            />
            <StatCard 
                title="New (30d)" 
                value={newCustomers} 
                icon={UserPlus} 
                color="text-green-500" 
                index={1}
            />
            <StatCard 
                title="Returning" 
                value={returningCustomers} 
                icon={ShoppingBag} 
                color="text-purple-500" 
                index={2}
            />
             <StatCard 
                title="VIP Members" 
                value={vipCustomers} 
                icon={Star} 
                color="text-yellow-500" 
                index={3}
            />
             <StatCard 
                title="Avg LTV" 
                value={`$${avgLifetimeValue}`} 
                icon={DollarSign} 
                color="text-emerald-500" 
                index={4}
            />
            <StatCard 
                title="Lost Users" 
                value={lostCustomers} 
                icon={UserMinus} 
                color="text-red-500" 
                index={5}
            />
        </div>
    );
};

export default CustomerStatsCards;
