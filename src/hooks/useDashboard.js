import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth, subDays, format, isSameDay } from 'date-fns';

export const useDashboard = () => {
    const [stats, setStats] = useState({
        totalRevenue: 0,
        totalOrders: 0,
        totalReservations: 0,
        activeCustomers: 0,
        avgOrderValue: 0,
        pendingOrders: 0,
        pendingReservations: 0,
        recentActivity: [],
        salesTrend: [],
        ordersTrend: [],
        popularItems: [],
        topCustomers: [],
        unreadMessages: 0,
        pendingReviews: 0,
        upcomingEvents: 0
    });
    const [loading, setLoading] = useState(true);
    const [dateRange, setDateRange] = useState('month'); // 'today', 'week', 'month'

    const fetchDashboardData = async () => {
        try {
            setLoading(true);

            // Time ranges
            const now = new Date();
            let startDate;
            
            if (dateRange === 'today') startDate = startOfDay(now);
            else if (dateRange === 'week') startDate = startOfWeek(now);
            else startDate = startOfMonth(now); // Default to month for "Current Period" stats if we strictly filtered. 
            // However, "Total Revenue" usually implies All Time or specific period. 
            // The prompt says "Today / This Week / This Month". I'll default to fetching 'All Time' for totals if not specified, 
            // but the prompt implies filtering.
            // Let's fetch ALL data for calculation flexibility, or structured queries for efficiency.
            // For this implementation, I will fetch robust datasets.

            // 1. Fetch Orders (All time for totals, or filtered? Prompt says "Total Revenue: Today / This Week / Month")
            // I'll fetch significant order history (e.g., last 30 days for charts) and use summary queries for totals.
            // Actually, fetching all orders for a small/medium restaurant is okay.
            
            const { data: orders, error: ordersError } = await supabase
                .from('orders')
                .select(`
                    *,
                    items:order_items (
                        *,
                        menu_item:menu_items (name, price)
                    ),
                    profile:profiles (full_name)
                `)
                .order('created_at', { ascending: false });

            if (ordersError) throw ordersError;

            // 2. Fetch Reservations
            const { data: reservations, error: resError } = await supabase
                .from('reservations')
                .select('*')
                .order('reservation_date', { ascending: true });
            
            if (resError) throw resError;

            // 3. Fetch Customers (Profiles)
            const { count: customerCount } = await supabase
                .from('profiles')
                .select('*', { count: 'exact', head: true });

            // 4. Fetch Reviews
            const { data: reviews } = await supabase
                .from('reviews')
                .select('*');

            // 5. Fetch Messages
            const { count: unreadMsgCount } = await supabase
                .from('contact_messages')
                .select('*', { count: 'exact', head: true })
                .eq('status', 'unread'); // Assuming status field exists, else just count all

            // 6. Fetch Upcoming Events
            const { count: upcomingEventsCount } = await supabase
                .from('events')
                .select('*', { count: 'exact', head: true })
                .gte('date', new Date().toISOString());


            // --- CALCULATIONS ---

            // Helper to check date range
            const isInRange = (dateStr, range) => {
                const date = new Date(dateStr);
                const now = new Date();
                if (range === 'today') return isSameDay(date, now);
                if (range === 'week') return date >= startOfWeek(now) && date <= endOfWeek(now);
                if (range === 'month') return date >= startOfMonth(now) && date <= endOfMonth(now);
                return true;
            };

            // Basic Totals (Based on selected range)
            const filteredOrders = orders.filter(o => isInRange(o.created_at, dateRange));
            const totalRevenue = filteredOrders.reduce((sum, o) => sum + (o.total_amount || 0), 0);
            const totalOrders = filteredOrders.length;
            const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

            // Pending Counts (Always real-time status)
            const pendingOrders = orders.filter(o => o.status === 'pending').length;
            const pendingReservations = reservations.filter(r => r.status === 'pending').length;
            const pendingReviewsCount = reviews ? reviews.filter(r => !r.is_approved).length : 0;

            // Trends (Last 30 Days fixed for charts)
            const last30Days = Array.from({ length: 30 }, (_, i) => {
                const d = subDays(new Date(), 29 - i);
                return format(d, 'MMM dd');
            });

            const salesTrend = last30Days.map(day => {
                const dayRevenue = orders
                    .filter(o => format(new Date(o.created_at), 'MMM dd') === day)
                    .reduce((sum, o) => sum + (o.total_amount || 0), 0);
                return { name: day, value: dayRevenue };
            });

            // Popular Items
            const itemCounts = {};
            orders.forEach(order => {
                if (order.items) {
                    order.items.forEach(item => {
                        const name = item.menu_item?.name || 'Unknown Item';
                        itemCounts[name] = (itemCounts[name] || 0) + item.quantity;
                    });
                }
            });
            const popularItems = Object.entries(itemCounts)
                .map(([name, count]) => ({ name, count }))
                .sort((a, b) => b.count - a.count)
                .slice(0, 5);

            // Update State
            setStats({
                totalRevenue,
                totalOrders,
                totalReservations: reservations.length,
                pendingReservations,
                activeCustomers: customerCount || 0,
                avgOrderValue,
                pendingOrders,
                salesTrend,
                popularItems,
                unreadMessages: unreadMsgCount || 0,
                pendingReviews: pendingReviewsCount,
                upcomingEvents: upcomingEventsCount || 0,
                recentOrders: orders.slice(0, 5) // Most recent 5
            });

        } catch (error) {
            console.error('Error fetching dashboard stats:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, [dateRange]);

    return { stats, loading, dateRange, setDateRange };
};
