import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, Legend } from 'recharts';
import GlassCard from '../../common/GlassCard';

const CustomerCharts = ({ customers }) => {
    
    // 1. Growth Chart Data (Cumulative customers over time)
    const growthData = React.useMemo(() => {
        const sorted = [...customers].sort((a, b) => new Date(a.joined_at) - new Date(b.joined_at));
        let count = 0;
        return sorted.map(c => {
            count++;
            return {
                date: new Date(c.joined_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
                count
            };
        }).slice(-30); // Last 30 points for cleaner chart
    }, [customers]);

    // 2. Top 10 Spenders
    const topSpenders = React.useMemo(() => {
        return [...customers]
            .sort((a, b) => b.total_spend - a.total_spend)
            .slice(0, 5)
            .map(c => ({
                name: c.full_name?.split(' ')[0] || 'User',
                spend: c.total_spend
            }));
    }, [customers]);

    // 3. Customer Distribution
    const distributionData = React.useMemo(() => {
        const newCust = customers.filter(c => {
            const d = new Date(c.joined_at);
            const now = new Date();
            return (now - d) / (1000 * 60 * 60 * 24) <= 30;
        }).length;
        
        const returning = customers.filter(c => c.total_orders >= 2).length;
        const oneTime = customers.filter(c => c.total_orders === 1).length;
        const inactive = customers.length - newCust - (returning - (newCust > returning ? 0 : 0)); // Rough estimate logic

        return [
            { name: 'New', value: newCust },
            { name: 'Returning', value: returning },
            { name: 'One-time', value: oneTime },
        ];
    }, [customers]);

    const COLORS = ['#10B981', '#8B5CF6', '#F59E0B', '#EF4444'];

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* Growth Chart */}
            <GlassCard className="p-6 col-span-2 relative overflow-hidden">
                 <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-500"></div>
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h3 className="text-lg font-bold text-white">Customer Growth</h3>
                        <p className="text-sm text-gray-400">Cumulative new signups over 30 days</p>
                    </div>
                </div>
                <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={growthData}>
                            <defs>
                                <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.4}/>
                                    <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                            <XAxis 
                                dataKey="date" 
                                stroke="#4B5563" 
                                fontSize={12} 
                                tickLine={false} 
                                axisLine={false} 
                                dy={10}
                            />
                            <YAxis 
                                stroke="#4B5563" 
                                fontSize={12} 
                                tickLine={false} 
                                axisLine={false} 
                                dx={-10}
                            />
                            <Tooltip 
                                contentStyle={{ backgroundColor: '#0F172A', borderColor: '#1F2937', color: '#fff', borderRadius: '8px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)' }}
                                itemStyle={{ color: '#10B981' }}
                                cursor={{ stroke: '#10B981', strokeWidth: 1, strokeDasharray: '4 4' }}
                            />
                            <Area 
                                type="monotone" 
                                dataKey="count" 
                                stroke="#10B981" 
                                strokeWidth={3} 
                                fillOpacity={1} 
                                fill="url(#colorCount)" 
                                activeDot={{ r: 6, strokeWidth: 0, fill: '#fff' }}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </GlassCard>

            {/* Top Spenders */}
            <GlassCard className="p-6 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-500"></div>
                <h3 className="text-lg font-bold text-white mb-2">VIP Spenders</h3>
                <p className="text-sm text-gray-400 mb-6">Top 5 highest value customers</p>
                <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={topSpenders} layout="vertical" barGap={10} barSize={24}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" horizontal={false} />
                            <XAxis type="number" stroke="#4B5563" fontSize={12} hide />
                            <YAxis 
                                dataKey="name" 
                                type="category" 
                                stroke="#9CA3AF" 
                                fontSize={13} 
                                tickLine={false} 
                                axisLine={false} 
                                width={80}
                                tick={{ fill: '#F3F4F6', fontWeight: 600 }}
                            />
                            <Tooltip 
                                cursor={{fill: '#ffffff05'}}
                                contentStyle={{ backgroundColor: '#0F172A', borderColor: '#1F2937', color: '#fff', borderRadius: '8px' }}
                                formatter={(value) => [`$${value.toLocaleString()}`, 'Total Spend']}
                            />
                            <Bar dataKey="spend" radius={[0, 6, 6, 0]}>
                                 {topSpenders.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={index < 3 ? '#F59E0B' : '#60A5FA'} fillOpacity={1} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </GlassCard>
        </div>
    );
};

export default CustomerCharts;
