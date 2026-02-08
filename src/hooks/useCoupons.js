import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { toast } from 'react-hot-toast';

export const useCoupons = () => {
    const [coupons, setCoupons] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchCoupons = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('coupons')
                .select('*')
                .order('created_at', { ascending: false });
            
            if (error) throw error;
            setCoupons(data || []);
        } catch (error) {
            console.error(error);
            toast.error('Failed to load coupons');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCoupons();
    }, []);

    const createCoupon = async (couponData) => {
        try {
            const { data, error } = await supabase
                .from('coupons')
                .insert([couponData])
                .select();

            if (error) throw error;
            setCoupons(prev => [data[0], ...prev]);
            toast.success('Coupon created');
            return true;
        } catch (error) {
            toast.error(error.message);
            return false;
        }
    };

    const toggleStatus = async (id, currentStatus) => {
        try {
            const { error } = await supabase
                .from('coupons')
                .update({ is_active: !currentStatus })
                .eq('id', id);

            if (error) throw error;
            
            setCoupons(prev => prev.map(c => c.id === id ? { ...c, is_active: !currentStatus } : c));
            toast.success('Status updated');
        } catch (error) {
            toast.error('Failed to update status');
        }
    };

    const updateCoupon = async (id, updates) => {
        try {
            const { error } = await supabase
                .from('coupons')
                .update(updates)
                .eq('id', id);

            if (error) throw error;
            
            setCoupons(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
            toast.success('Coupon updated');
            return true;
        } catch (error) {
            toast.error('Failed to update coupon');
            return false;
        }
    };

    const deleteCoupon = async (id) => {
        try {
            const { error } = await supabase.from('coupons').delete().eq('id', id);
            if (error) throw error;
            setCoupons(prev => prev.filter(c => c.id !== id));
            toast.success('Coupon deleted');
            return true;
        } catch (error) {
            toast.error('Failed to delete coupon');
            return false;
        }
    };

    return { coupons, loading, createCoupon, updateCoupon, toggleStatus, deleteCoupon };
};
