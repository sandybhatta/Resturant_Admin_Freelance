import React, { useEffect, useState } from 'react';
import { X, Calendar, ShoppingBag, Clock, Star, Mail, Phone, MapPin, TrendingUp, Award, AlertTriangle, Heart } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '../../../lib/supabase';
import { format, isValid, differenceInDays } from 'date-fns';

const safeFormat = (dateStr, formatStr) => {
    if (!dateStr) return 'N/A';
    const date = new Date(dateStr);
    return isValid(date) ? format(date, formatStr) : 'Invalid Date';
};

const CustomerDrawer = ({ customer, onClose }) => {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        favoriteItem: 'Unknown',
        avgDaysBetweenOrders: 0,
        maxSpend: 0,
        cancellationRate: 0
    });

    // Fetch detailed timeline when drawer opens
    useEffect(() => {
        if (!customer) return;

        const fetchHistory = async () => {
            setLoading(true);
            try {
                // 1. Fetch Orders with Items
                const { data: orders } = await supabase
                    .from('orders')
                    .select(`
                        id, 
                        created_at, 
                        total_amount, 
                        status,
                        order_items (
                            quantity,
                            menu_items (name)
                        )
                    `)
                    .eq('user_id', customer.id)
                    .order('created_at', { ascending: false });

                // 2. Fetch Reservations
                const { data: reservations } = await supabase
                    .from('reservations')
                    .select('id, created_at, reservation_date, status')
                    .eq('user_id', customer.id);

                // 3. Fetch Reviews
                const { data: reviews } = await supabase
                    .from('reviews')
                    .select('id, created_at, rating, comment')
                    .eq('user_id', customer.id);

                // --- Calculate Advanced Stats ---
                if (orders && orders.length > 0) {
                    // Max Spend
                    const maxSpend = Math.max(...orders.map(o => o.total_amount || 0));

                    // Cancellation Rate
                    const cancelled = orders.filter(o => o.status === 'cancelled').length;
                    const cancellationRate = ((cancelled / orders.length) * 100).toFixed(0);

                    // Avg Days Between Orders
                    let totalDaysDiff = 0;
                    let diffCount = 0;
                    const sortedOrders = [...orders].sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
                    for (let i = 1; i < sortedOrders.length; i++) {
                        const diff = differenceInDays(new Date(sortedOrders[i].created_at), new Date(sortedOrders[i-1].created_at));
                        totalDaysDiff += diff;
                        diffCount++;
                    }
                    const avgDays = diffCount > 0 ? (totalDaysDiff / diffCount).toFixed(1) : 0;

                    // Favorite Item
                    const itemCounts = {};
                    orders.forEach(order => {
                        if (order.order_items) {
                            order.order_items.forEach(item => {
                                const name = item.menu_items?.name;
                                if (name) {
                                    itemCounts[name] = (itemCounts[name] || 0) + (item.quantity || 1);
                                }
                            });
                        }
                    });
                    const favoriteItem = Object.keys(itemCounts).reduce((a, b) => itemCounts[a] > itemCounts[b] ? a : b, 'N/A');

                    setStats({
                        maxSpend,
                        cancellationRate,
                        avgDaysBetweenOrders: avgDays,
                        favoriteItem
                    });
                }

                // Combine and sort history
                const combined = [
                    ...(orders || []).map(o => ({ type: 'order', date: new Date(o.created_at), data: o })),
                    ...(reservations || []).map(r => ({ type: 'reservation', date: new Date(r.created_at), data: r })),
                    ...(reviews || []).map(r => ({ type: 'review', date: new Date(r.created_at), data: r })),
                ].sort((a, b) => b.date - a.date);

                setHistory(combined);
            } catch (err) {
                console.error("Error fetching history", err);
            } finally {
                setLoading(false);
            }
        };

        fetchHistory();
    }, [customer]);

    if (!customer) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-50 flex justify-end">
                <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                />
                
                <motion.div 
                    initial={{ x: '100%' }}
                    animate={{ x: 0 }}
                    exit={{ x: '100%' }}
                    transition={{ type: "spring", damping: 25, stiffness: 200 }}
                    className="relative w-full md:max-w-2xl bg-dark-card border-l border-white/10 h-full shadow-2xl overflow-y-auto custom-scrollbar"
                >
                    {/* Header */}
                    <div className="p-6 border-b border-white/10 flex flex-col md:flex-row justify-between items-start md:items-center bg-gradient-to-r from-primary-900/40 via-purple-900/20 to-transparent gap-4">
                        <div className="flex gap-4 items-center">
                            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center text-3xl font-bold text-white shadow-lg ring-2 ring-white/10">
                                {customer.full_name?.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-white mb-1 flex items-center gap-2">
                                    {customer.full_name}
                                    {customer.total_spend > 5000 && <Award className="w-5 h-5 text-yellow-400" />}
                                </h2>
                                <div className="flex flex-wrap gap-x-4 gap-y-2 text-gray-400 text-sm">
                                    {customer.email && <span className="flex items-center gap-1 hover:text-white transition-colors"><Mail className="w-3 h-3"/> {customer.email}</span>}
                                    {customer.phone && <span className="flex items-center gap-1 hover:text-white transition-colors"><Phone className="w-3 h-3"/> {customer.phone}</span>}
                                </div>
                                <div className="flex gap-2 mt-3">
                                    <span className="px-2.5 py-1 rounded-full bg-white/10 text-xs text-white border border-white/10">
                                        Joined {safeFormat(customer.joined_at || customer.created_at, 'MMM yyyy')}
                                    </span>
                                    {customer.total_spend > 1000 ? (
                                        <span className="px-2.5 py-1 rounded-full bg-yellow-500/20 text-yellow-400 text-xs font-bold border border-yellow-500/20 shadow-[0_0_10px_rgba(234,179,8,0.2)]">
                                            VIP Member
                                        </span>
                                    ) : (
                                        <span className="px-2.5 py-1 rounded-full bg-blue-500/20 text-blue-400 text-xs font-bold border border-blue-500/20">
                                            Standard
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                        <button onClick={onClose} className="absolute top-4 right-4 md:static p-2 hover:bg-white/10 rounded-full transition-colors group">
                            <X className="w-6 h-6 text-gray-400 group-hover:text-white group-hover:rotate-90 transition-all duration-300" />
                        </button>
                    </div>

                    {/* Quick Stats Row */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 p-4 md:p-6 border-b border-white/10 bg-white/5">
                        <div className="bg-dark-bg/50 p-3 rounded-xl border border-white/5 text-center hover:bg-white/5 transition-colors">
                            <div className="text-2xl font-bold text-white mb-1">{customer.total_orders}</div>
                            <div className="text-[10px] md:text-xs text-gray-400 uppercase tracking-wider font-medium">Orders</div>
                        </div>
                        <div className="bg-dark-bg/50 p-3 rounded-xl border border-white/5 text-center hover:bg-white/5 transition-colors">
                            <div className="text-2xl font-bold text-primary-400 mb-1">${customer.total_spend?.toFixed(0)}</div>
                            <div className="text-[10px] md:text-xs text-gray-400 uppercase tracking-wider font-medium">Lifetime Spend</div>
                        </div>
                        <div className="bg-dark-bg/50 p-3 rounded-xl border border-white/5 text-center hover:bg-white/5 transition-colors">
                            <div className="text-2xl font-bold text-white mb-1">{customer.reservations_count}</div>
                            <div className="text-[10px] md:text-xs text-gray-400 uppercase tracking-wider font-medium">Reservations</div>
                        </div>
                        <div className="bg-dark-bg/50 p-3 rounded-xl border border-white/5 text-center hover:bg-white/5 transition-colors">
                            <div className="text-2xl font-bold text-yellow-400 flex justify-center items-center gap-1 mb-1">
                                {Number(customer.avg_rating).toFixed(1)} <Star className="w-4 h-4 fill-current" />
                            </div>
                            <div className="text-[10px] md:text-xs text-gray-400 uppercase tracking-wider font-medium">Avg Rating</div>
                        </div>
                    </div>

                    {/* Advanced Insights Grid */}
                    {!loading && (
                        <div className="grid grid-cols-2 gap-3 px-6 py-4 border-b border-white/10 bg-gradient-to-b from-transparent to-white/5">
                             <div className="flex items-start gap-3 p-3 rounded-xl bg-white/5 border border-white/5">
                                <div className="p-2 rounded-lg bg-pink-500/20 text-pink-400">
                                    <Heart className="w-4 h-4" />
                                </div>
                                <div>
                                    <p className="text-xs text-gray-400 uppercase tracking-wider mb-0.5">Favorite</p>
                                    <p className="text-sm font-bold text-white truncate max-w-[120px]">{stats.favoriteItem}</p>
                                </div>
                             </div>
                             
                             <div className="flex items-start gap-3 p-3 rounded-xl bg-white/5 border border-white/5">
                                <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400">
                                    <TrendingUp className="w-4 h-4" />
                                </div>
                                <div>
                                    <p className="text-xs text-gray-400 uppercase tracking-wider mb-0.5">Max Spend</p>
                                    <p className="text-sm font-bold text-white">${stats.maxSpend}</p>
                                </div>
                             </div>

                             <div className="flex items-start gap-3 p-3 rounded-xl bg-white/5 border border-white/5">
                                <div className="p-2 rounded-lg bg-blue-500/20 text-blue-400">
                                    <Clock className="w-4 h-4" />
                                </div>
                                <div>
                                    <p className="text-xs text-gray-400 uppercase tracking-wider mb-0.5">Frequency</p>
                                    <p className="text-sm font-bold text-white">Every {stats.avgDaysBetweenOrders} days</p>
                                </div>
                             </div>

                             <div className="flex items-start gap-3 p-3 rounded-xl bg-white/5 border border-white/5">
                                <div className="p-2 rounded-lg bg-red-500/20 text-red-400">
                                    <AlertTriangle className="w-4 h-4" />
                                </div>
                                <div>
                                    <p className="text-xs text-gray-400 uppercase tracking-wider mb-0.5">Cancel Rate</p>
                                    <p className="text-sm font-bold text-white">{stats.cancellationRate}%</p>
                                </div>
                             </div>
                        </div>
                    )}

                    {/* Timeline Content */}
                    <div className="p-6">
                        <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2 sticky top-0 bg-dark-card/95 backdrop-blur-md z-10 py-3 -mt-3 border-b border-white/5">
                            <Clock className="w-5 h-5 text-primary-400" /> Activity Timeline
                        </h3>
                        
                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-12 text-gray-500 gap-3">
                                <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
                                <p>Analyzing customer history...</p>
                            </div>
                        ) : (
                            <div className="relative border-l-2 border-white/10 ml-3 space-y-8 pb-10">
                                {history.map((item, i) => (
                                    <div key={i} className="relative pl-8 group">
                                        {/* Icon Dot */}
                                        <div className={`absolute -left-[9px] top-0 w-4 h-4 rounded-full border-2 border-dark-card transition-transform group-hover:scale-125
                                            ${item.type === 'order' ? 'bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]' : 
                                              item.type === 'reservation' ? 'bg-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.5)]' : 'bg-yellow-500 shadow-[0_0_10px_rgba(234,179,8,0.5)]'}`} 
                                        />
                                        
                                        <div className="flex flex-col">
                                            <span className="text-xs text-gray-500 mb-1 font-mono">
                                                {safeFormat(item.date, 'MMM d, h:mm a')}
                                            </span>
                                            
                                            {item.type === 'order' && (
                                                <div className="bg-white/5 p-4 rounded-xl border border-white/5 hover:border-blue-500/50 hover:bg-blue-500/5 transition-all duration-300">
                                                    <div className="flex justify-between items-start mb-2">
                                                        <span className="text-blue-300 font-bold flex items-center gap-2">
                                                            <ShoppingBag className="w-4 h-4" /> Order Placed
                                                        </span>
                                                        <span className="font-bold text-white text-lg">${item.data.total_amount}</span>
                                                    </div>
                                                    <div className="flex justify-between items-end">
                                                        <div className="text-sm text-gray-400">
                                                            {item.data.order_items?.length 
                                                                ? `${item.data.order_items.length} items • ${item.data.order_items.slice(0, 2).map(i => i.menu_items?.name).join(', ')}${item.data.order_items.length > 2 ? '...' : ''}`
                                                                : 'Order details'
                                                            }
                                                        </div>
                                                        <span className={`text-[10px] uppercase font-bold px-2 py-1 rounded-md
                                                            ${item.data.status === 'completed' ? 'bg-green-500/20 text-green-400' : 
                                                              item.data.status === 'cancelled' ? 'bg-red-500/20 text-red-400' : 'bg-gray-500/20 text-gray-400'}`}>
                                                            {item.data.status}
                                                        </span>
                                                    </div>
                                                </div>
                                            )}

                                            {item.type === 'reservation' && (
                                                <div className="bg-white/5 p-4 rounded-xl border border-white/5 hover:border-purple-500/50 hover:bg-purple-500/5 transition-all duration-300">
                                                    <div className="flex justify-between items-center mb-1">
                                                        <span className="text-purple-300 font-bold flex items-center gap-2">
                                                            <Calendar className="w-4 h-4" /> Table Reservation
                                                        </span>
                                                    </div>
                                                    <p className="text-sm text-gray-400 mt-1">
                                                        Scheduled for <span className="text-white font-medium">{safeFormat(item.data.reservation_date, 'MMMM d, yyyy')}</span>
                                                    </p>
                                                    <span className={`inline-block mt-2 text-[10px] uppercase font-bold px-2 py-1 rounded-md bg-purple-500/10 text-purple-400`}>
                                                        {item.data.status}
                                                    </span>
                                                </div>
                                            )}
                                            
                                            {item.type === 'review' && (
                                                <div className="bg-white/5 p-4 rounded-xl border border-white/5 hover:border-yellow-500/50 hover:bg-yellow-500/5 transition-all duration-300">
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <span className="text-yellow-300 font-bold">Wrote a Review</span>
                                                        <div className="flex text-yellow-500">
                                                            {[...Array(5)].map((_, i) => (
                                                                <Star key={i} className={`w-3 h-3 ${i < item.data.rating ? 'fill-current' : 'opacity-30'}`} />
                                                            ))}
                                                        </div>
                                                    </div>
                                                    <p className="text-sm text-gray-300 italic pl-3 border-l-2 border-yellow-500/30">"{item.data.comment}"</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                                {history.length === 0 && (
                                    <div className="pl-6 text-gray-500 italic flex items-center gap-2">
                                        <Clock className="w-4 h-4 opacity-50" /> No activity recorded yet.
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default CustomerDrawer;
