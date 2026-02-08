import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { startOfWeek, endOfWeek, subWeeks, format } from 'date-fns';

export const useStats = () => {
    const [stats, setStats] = useState({
        totalRevenue: 0,
        totalOrders: 0,
        pendingOrders: 0,
        totalCustomers: 0,
        recentOrders: [],
        revenueData: [] 
    });
    const [loading, setLoading] = useState(true);

    const fetchStats = async () => {
        try {
            setLoading(true);
            
            // 1. Fetch Orders for calculations
            const { data: orders, error: ordersError } = await supabase
                .from('orders')
                .select('*');
                
            if (ordersError) throw ordersError;

            // 2. Fetch Customers Count
            const { count: customersCount, error: customersError } = await supabase
                .from('profiles')
                .select('*', { count: 'exact', head: true });

            if (customersError) throw customersError;

            // Calculations
            const totalRevenue = orders.reduce((acc, order) => acc + (order.total_amount || 0), 0);
            const totalOrders = orders.length;
            const pendingOrders = orders.filter(o => o.status === 'pending').length;

            // Revenue Data for Chart (Last 7 days)
            const today = new Date();
            const last7Days = Array.from({ length: 7 }, (_, i) => {
                const d = new Date();
                d.setDate(today.getDate() - i);
                return format(d, 'yyyy-MM-dd');
            }).reverse();

            const revenueData = last7Days.map(date => {
                const dayRevenue = orders
                    .filter(o => o.created_at.startsWith(date))
                    .reduce((acc, o) => acc + (o.total_amount || 0), 0);
                return {
                    name: format(new Date(date), 'MMM d'),
                    revenue: dayRevenue
                };
            });

            // Recent Orders
            const sortedOrders = [...orders].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
            const recentOrders = sortedOrders.slice(0, 5);

            setStats({
                totalRevenue,
                totalOrders,
                pendingOrders,
                totalCustomers: customersCount || 0,
                recentOrders,
                revenueData
            });

        } catch (error) {
            console.error('Error fetching stats:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStats();
    }, []);

    return { stats, loading };
};
