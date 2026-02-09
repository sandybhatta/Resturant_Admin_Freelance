import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { startOfDay, endOfDay, subDays, startOfMonth, endOfMonth, startOfYear, endOfYear, subMonths, isWithinInterval, parseISO, format } from 'date-fns';

export const useAnalytics = () => {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [dateRange, setDateRange] = useState({
        startDate: startOfMonth(new Date()),
        endDate: endOfDay(new Date()),
        label: 'This Month'
    });
    const [data, setData] = useState({
        kpi: {},
        charts: {},
        menu: {},
        customers: {},
        events: {},
        coupons: {},
        insights: []
    });

    const fetchAnalytics = async () => {
        setLoading(true);
        setError(null);
        try {
            const { startDate, endDate } = dateRange;
            const startIso = startDate.toISOString();
            const endIso = endDate.toISOString();

            // Parallel fetching for performance
            const [
                { data: orders, error: ordersError },
                { data: orderItems, error: itemsError },
                { data: menuItems, error: menuError },
                { data: profiles, error: profilesError },
                { data: reservations, error: reservationsError },
                { data: reviews, error: reviewsError },
                { data: events, error: eventsError },
                { data: bookings, error: bookingsError },
                { data: coupons, error: couponsError }
            ] = await Promise.all([
                supabase.from('orders').select('*').gte('created_at', startIso).lte('created_at', endIso),
                supabase.from('order_items').select('*, menu_item:menu_items(name, category_id, category:menu_categories(name))').gte('created_at', startIso).lte('created_at', endIso),
                supabase.from('menu_items').select('*'),
                supabase.from('profiles').select('*'), // Profiles might be created outside range, but we need them for customer insights
                supabase.from('reservations').select('*').gte('reservation_date', format(startDate, 'yyyy-MM-dd')).lte('reservation_date', format(endDate, 'yyyy-MM-dd')),
                supabase.from('reviews').select('*').gte('created_at', startIso).lte('created_at', endIso),
                supabase.from('events').select('*'),
                supabase.from('event_bookings').select('*').gte('created_at', startIso).lte('created_at', endIso),
                supabase.from('coupons').select('*')
            ]);

            if (ordersError) throw ordersError;
            if (itemsError) throw itemsError;

            // --- Aggregations ---

            // 1. KPIs
            const totalRevenue = orders.reduce((sum, o) => sum + (o.total_amount || 0), 0);
            const totalOrders = orders.length;
            const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
            const totalDiscounts = orders.reduce((sum, o) => sum + (o.discount_amount || 0), 0);
            const totalReservations = reservations?.length || 0;
            const approvedReviews = reviews?.filter(r => r.is_approved) || [];
            const avgRating = approvedReviews.length > 0 
                ? approvedReviews.reduce((sum, r) => sum + r.rating, 0) / approvedReviews.length 
                : 0;
            const totalBookings = bookings?.length || 0;

            // 2. Charts
            // Revenue & Orders per Day
            const dailyData = {};
            orders.forEach(order => {
                const day = format(parseISO(order.created_at), 'MMM dd');
                if (!dailyData[day]) dailyData[day] = { date: day, revenue: 0, orders: 0 };
                dailyData[day].revenue += order.total_amount || 0;
                dailyData[day].orders += 1;
            });
            const revenueTrend = Object.values(dailyData);

            // Pickup vs Delivery
            const deliveryType = { pickup: 0, delivery: 0 };
            orders.forEach(o => {
                if (o.delivery_type && deliveryType[o.delivery_type] !== undefined) {
                    deliveryType[o.delivery_type] += 1;
                }
            });

            // 3. Menu Performance
            const itemPerformance = {}; // { itemId: { name, quantity, revenue, category } }
            
            orderItems?.forEach(item => {
                const id = item.menu_item_id;
                if (!id || !item.menu_item) return;
                
                if (!itemPerformance[id]) {
                    itemPerformance[id] = {
                        id,
                        name: item.menu_item.name,
                        category: item.menu_item?.category?.name || 'Uncategorized',
                        quantity: 0,
                        revenue: 0
                    };
                }
                itemPerformance[id].quantity += item.quantity || 0;
                itemPerformance[id].revenue += (item.price || 0) * (item.quantity || 0);
            });

            const topItems = Object.values(itemPerformance).sort((a, b) => b.quantity - a.quantity).slice(0, 5);
            const worstItems = Object.values(itemPerformance).sort((a, b) => a.quantity - b.quantity).slice(0, 5);

            // 4. Customer Insights
            const customerStats = {}; // { userId: { name, orders, spent, lastOrder } }
            orders.forEach(o => {
                if (!o.user_id) return;
                if (!customerStats[o.user_id]) customerStats[o.user_id] = { id: o.user_id, orders: 0, spent: 0, lastOrder: null };
                
                const stats = customerStats[o.user_id];
                stats.orders += 1;
                stats.spent += o.total_amount || 0;
                if (!stats.lastOrder || new Date(o.created_at) > new Date(stats.lastOrder)) {
                    stats.lastOrder = o.created_at;
                }
            });

            // Customer Segmentation Counts
            let newCustomersCount = 0;
            let returningCustomersCount = 0;
            let oneTimeCustomersCount = 0;

            // Check against profiles created_at for "New Customers"
            profiles?.forEach(p => {
                const joinedAt = new Date(p.created_at);
                if (joinedAt >= startDate && joinedAt <= endDate) {
                    newCustomersCount++;
                }
            });

            Object.values(customerStats).forEach(c => {
                if (c.orders > 1) returningCustomersCount++;
                if (c.orders === 1) oneTimeCustomersCount++;
            });
            
            // Enrich with profile data for Top Customers
            const enrichedCustomers = Object.values(customerStats).map(stat => {
                const profile = profiles?.find(p => p.id === stat.id);
                return {
                    ...stat,
                    name: profile?.full_name || 'Unknown',
                    email: profile?.email || '-', // If email is in profiles
                    aov: stat.spent / stat.orders
                };
            }).sort((a, b) => b.spent - a.spent).slice(0, 10);

            // High Value Customers (Top 10% of spenders)
            const highValueCount = Math.ceil(Object.keys(customerStats).length * 0.1);

            // 5. Coupon Performance
            const couponStats = {};
            orders.forEach(o => {
                 if (o.coupon_code) {
                     if (!couponStats[o.coupon_code]) couponStats[o.coupon_code] = { code: o.coupon_code, count: 0, discount: 0 };
                     couponStats[o.coupon_code].count += 1;
                     couponStats[o.coupon_code].discount += o.discount_amount || 0;
                 }
            });
            const topCoupons = Object.values(couponStats).sort((a, b) => b.count - a.count);

            // 6. Business Insights (Simple Logic)
            const insights = [];
            if (avgOrderValue > 50) insights.push("Average Order Value is strong (> $50).");
            if (deliveryType.delivery > deliveryType.pickup) insights.push("Delivery is the preferred method.");
            const busyHour = getBusyHour(orders);
            if (busyHour) insights.push(`Peak order time is around ${busyHour}:00.`);
            if (topItems.length > 0) insights.push(`Most popular item: ${topItems[0].name}.`);


            setData({
                kpi: {
                    totalRevenue,
                    totalOrders,
                    avgOrderValue,
                    totalDiscounts,
                    totalReservations,
                    totalReviews: reviews?.length || 0,
                    avgRating,
                    totalBookings
                },
                charts: {
                    revenueTrend,
                    deliverySplit: [
                        { name: 'Pickup', value: deliveryType.pickup },
                        { name: 'Delivery', value: deliveryType.delivery }
                    ]
                },
                menu: { topItems, worstItems, allItems: Object.values(itemPerformance) },
                customers: { 
                    topCustomers: enrichedCustomers,
                    allCustomers: Object.values(customerStats).map(stat => {
                        const profile = profiles?.find(p => p.id === stat.id);
                        return {
                            ...stat,
                            name: profile?.full_name || 'Unknown',
                            email: profile?.email || '-',
                            phone: profile?.phone || '-',
                            aov: stat.spent / stat.orders
                        };
                    }),
                    newCount: newCustomersCount,
                    returningCount: returningCustomersCount,
                    oneTimeCount: oneTimeCustomersCount,
                    highValueCount
                },
                coupons: { topCoupons },
                insights
            });

        } catch (err) {
            console.error(err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAnalytics();
    }, [dateRange]);

    const getBusyHour = (orders) => {
        if (!orders.length) return null;
        const hours = {};
        orders.forEach(o => {
            const h = new Date(o.created_at).getHours();
            hours[h] = (hours[h] || 0) + 1;
        });
        return Object.keys(hours).reduce((a, b) => hours[a] > hours[b] ? a : b);
    };

    return {
        loading,
        error,
        dateRange,
        setDateRange,
        data,
        refresh: fetchAnalytics
    };
};
