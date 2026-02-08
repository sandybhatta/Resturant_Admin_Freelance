import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { toast } from 'react-hot-toast';

export const useMessages = () => {
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchMessages = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('contact_messages')
                .select('*')
                .order('created_at', { ascending: false });
            
            if (error) throw error;
            setMessages(data || []);
        } catch (error) {
            console.error(error);
            toast.error('Failed to load messages');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMessages();

        // Realtime subscription
        const channel = supabase
            .channel('contact_messages_changes')
            .on('postgres_changes', 
                { event: '*', schema: 'public', table: 'contact_messages' }, 
                (payload) => {
                    if (payload.eventType === 'INSERT') {
                        setMessages(prev => [payload.new, ...prev]);
                        toast('New message received!', { icon: '📩' });
                    } else if (payload.eventType === 'UPDATE') {
                        setMessages(prev => prev.map(msg => msg.id === payload.new.id ? payload.new : msg));
                    } else if (payload.eventType === 'DELETE') {
                        setMessages(prev => prev.filter(msg => msg.id !== payload.old.id));
                    }
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, []);

    const markAsRead = async (id, currentStatus) => {
        // Optimistic update
        if (currentStatus) return;
        
        try {
            const { error } = await supabase
                .from('contact_messages')
                .update({ is_read: true })
                .eq('id', id);

            if (error) throw error;
            // State update handled by realtime (or local if needed for instant feedback)
            setMessages(prev => prev.map(m => m.id === id ? { ...m, is_read: true } : m));
        } catch (error) {
            console.error(error);
            toast.error('Failed to mark as read');
        }
    };

    const deleteMessage = async (id) => {
        try {
            const { error } = await supabase.from('contact_messages').delete().eq('id', id);
            if (error) throw error;
            // State update handled by realtime
            setMessages(prev => prev.filter(m => m.id !== id));
            toast.success('Message deleted');
        } catch (error) {
            toast.error('Failed to delete message');
        }
    };

    return { messages, loading, markAsRead, deleteMessage };
};
