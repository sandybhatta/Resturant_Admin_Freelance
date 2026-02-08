import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { toast } from 'react-hot-toast';

export const useReviews = () => {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchReviews = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('reviews')
                .select(`
                    *,
                    menu_items (name, image_url),
                    profiles (full_name)
                `)
                .order('created_at', { ascending: false });
            
            if (error) throw error;
            setReviews(data || []);
        } catch (error) {
            console.error(error);
            toast.error('Failed to load reviews');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReviews();
    }, []);

    const toggleApproval = async (id, currentStatus) => {
        try {
            const { error } = await supabase
                .from('reviews')
                .update({ is_approved: !currentStatus })
                .eq('id', id);

            if (error) throw error;
            
            setReviews(prev => prev.map(r => r.id === id ? { ...r, is_approved: !currentStatus } : r));
            toast.success(currentStatus ? 'Review unapproved' : 'Review approved');
        } catch (error) {
            toast.error('Failed to update status');
        }
    };

    const deleteReview = async (id) => {
        try {
            const { error } = await supabase.from('reviews').delete().eq('id', id);
            if (error) throw error;
            setReviews(prev => prev.filter(r => r.id !== id));
            toast.success('Review deleted');
        } catch (error) {
            toast.error('Failed to delete review');
        }
    };

    return { reviews, loading, toggleApproval, deleteReview };
};
