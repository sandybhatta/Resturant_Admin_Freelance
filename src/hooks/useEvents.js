import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { toast } from 'react-hot-toast';

export const useEvents = () => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchEvents = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('events')
                .select('*')
                .order('event_date', { ascending: true });
            
            if (error) throw error;
            setEvents(data || []);
        } catch (error) {
            console.error(error);
            toast.error('Failed to load events');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEvents();
    }, []);

    const createEvent = async (eventData, bannerFile) => {
        try {
            let bannerUrl = eventData.banner_url || '';

            if (bannerFile) {
                const fileExt = bannerFile.name.split('.').pop();
                const fileName = `${Math.random()}.${fileExt}`;
                const { error: uploadError } = await supabase.storage
                    .from('events')
                    .upload(fileName, bannerFile);

                if (uploadError) throw uploadError;

                const { data: { publicUrl } } = supabase.storage
                    .from('events')
                    .getPublicUrl(fileName);
                
                bannerUrl = publicUrl;
            }

            const { data, error } = await supabase
                .from('events')
                .insert([{ ...eventData, banner_url: bannerUrl }])
                .select();

            if (error) throw error;
            setEvents(prev => [...prev, data[0]]);
            toast.success('Event created');
            return true;
        } catch (error) {
            console.error(error);
            toast.error(error.message);
            return false;
        }
    };

    const updateEvent = async (id, updates, bannerFile) => {
        try {
            let bannerUrl = updates.banner_url;

            if (bannerFile) {
                const fileExt = bannerFile.name.split('.').pop();
                const fileName = `${Math.random()}.${fileExt}`;
                const { error: uploadError } = await supabase.storage
                    .from('events')
                    .upload(fileName, bannerFile);

                if (uploadError) throw uploadError;

                const { data: { publicUrl } } = supabase.storage
                    .from('events')
                    .getPublicUrl(fileName);
                
                bannerUrl = publicUrl;
            }

            const { error } = await supabase
                .from('events')
                .update({ ...updates, banner_url: bannerUrl })
                .eq('id', id);

            if (error) throw error;
            fetchEvents();
            toast.success('Event updated');
            return true;
        } catch (error) {
            console.error(error);
            toast.error(error.message);
            return false;
        }
    };

    const deleteEvent = async (id) => {
        try {
            const { error } = await supabase.from('events').delete().eq('id', id);
            if (error) throw error;
            setEvents(prev => prev.filter(e => e.id !== id));
            toast.success('Event deleted');
        } catch (error) {
            toast.error('Failed to delete event');
        }
    };

    const fetchBookings = async (eventId) => {
        try {
            const { data, error } = await supabase
                .from('event_bookings')
                .select(`
                    *,
                    profiles:user_id (full_name, email, phone)
                `)
                .eq('event_id', eventId);
            
            if (error) throw error;
            return data;
        } catch (error) {
            console.error(error);
            toast.error('Failed to load bookings');
            return [];
        }
    };

    return {
        events,
        loading,
        createEvent,
        updateEvent,
        deleteEvent,
        fetchBookings
    };
};
