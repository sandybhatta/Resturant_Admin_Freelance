import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { toast } from 'react-hot-toast';
import useSound from 'use-sound';
import { useNotifications } from '../context/NotificationContext';
import { useAuth } from './useAuth';

export const useReservations = () => {
    const [reservations, setReservations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { reservationUpdateTrigger } = useNotifications();
    const { user } = useAuth();

    // Optional: Sound for new reservation (ensure file exists or remove)
    const [playNewReservation] = useSound('/sounds/new-order.mp3', { volume: 0.5 }); 

    const fetchReservations = async (silent = false) => {
        try {
            if (!silent) setLoading(true);
            const { data, error } = await supabase
                .from('reservations')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setReservations(data || []);
        } catch (err) {
            console.error('Error fetching reservations:', err);
            setError(err.message);
            toast.error('Failed to load reservations');
        } finally {
            if (!silent) setLoading(false);
        }
    };

    // Listen to real-time updates
  useEffect(() => {
    if (!user) return;

    fetchReservations();

    const channel = supabase
      .channel('admin_reservations')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'reservations' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
              setReservations((prev) => [payload.new, ...prev]);
              // NotificationContext handles the sound and global toast
          } else if (payload.eventType === 'UPDATE') {
            setReservations((prev) => 
              prev.map((res) => 
                res.id === payload.new.id ? { ...res, ...payload.new } : res
              )
            );
          } else if (payload.eventType === 'DELETE') {
            setReservations((prev) => prev.filter((res) => res.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

    const updateStatus = async (id, status) => {
        try {
            const { error } = await supabase
                .from('reservations')
                .update({ status })
                .eq('id', id);

            if (error) throw error;
            
            // State update handled by realtime, but optimistic update is good too
            setReservations(prev => prev.map(r => r.id === id ? { ...r, status } : r));
            toast.success(`Reservation ${status}`);
        } catch (err) {
            console.error(err);
            toast.error('Failed to update status');
        }
    };

    const deleteReservation = async (id) => {
        try {
            const { error } = await supabase.from('reservations').delete().eq('id', id);
            if (error) throw error;
            // Realtime will handle removal from list
            toast.success('Reservation deleted');
        } catch (err) {
            console.error(err);
            toast.error('Failed to delete');
        }
    };

    return { reservations, loading, error, updateStatus, deleteReservation };
};
