import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { toast } from 'react-hot-toast';
import useSound from 'use-sound'; // Optional, might need to install
import { useNotifications } from '../context/NotificationContext';
import { useAuth } from './useAuth';

export const useOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { orderUpdateTrigger } = useNotifications();
  const { user } = useAuth();
  
  // Sounds
  const [playNewOrder] = useSound('/sounds/new-order.mp3', { volume: 0.5 }); // Ensure this file exists or use a purely frontend alert for now if file missing

  const fetchOrders = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          profiles:user_id (full_name, phone),
          order_items (
            id,
            quantity,
            price, 
            menu_item:menu_item_id (
              id,
              name,
              image_url
            )
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setOrders(data || []);
    } catch (err) {
      console.error('Error fetching orders:', err);
      setError(err.message);
      toast.error('Failed to load orders');
    } finally {
      if (!silent) setLoading(false);
    }
  };

  // Listen to real-time updates directly for data consistency
  useEffect(() => {
    if (!user) return;

    fetchOrders();

    const channel = supabase
      .channel('admin_orders')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        async (payload) => {
          if (payload.eventType === 'INSERT') {
            // Fetch the full order with relations because the payload only has the raw row
            const { data, error } = await supabase
              .from('orders')
              .select(`
                *,
                profiles:user_id (full_name, phone),
                order_items (
                  id,
                  quantity,
                  price, 
                  menu_item:menu_item_id (
                    id,
                    name,
                    image_url
                  )
                )
              `)
              .eq('id', payload.new.id)
              .single();
            
            if (!error && data) {
              setOrders((prev) => [data, ...prev]);
              // NotificationContext handles the sound and global toast
            }
          } else if (payload.eventType === 'UPDATE') {
            setOrders((prev) => 
              prev.map((order) => 
                order.id === payload.new.id ? { ...order, ...payload.new } : order
              )
            );
          } else if (payload.eventType === 'DELETE') {
            setOrders((prev) => prev.filter((order) => order.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const updateOrderStatus = async (orderId, status) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status })
        .eq('id', orderId);

      if (error) throw error;
      
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
      toast.success(`Order updated to ${status}`);
    } catch (err) {
      console.error('Error updating order:', err);
      toast.error('Failed to update status');
    }
  };
  
  const updateOrderPriority = async (orderId, priority) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ priority })
        .eq('id', orderId);

      if (error) throw error;
      
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, priority } : o));
      toast.success(`Priority updated to ${priority}`);
    } catch (err) {
      console.error('Error updating priority:', err);
      toast.error('Failed to update priority');
    }
  };

  const updateOrderNotes = async (orderId, notes, type = 'admin_notes') => {
      try {
          const updateData = {};
          updateData[type] = notes;
          
          const { error } = await supabase
            .from('orders')
            .update(updateData)
            .eq('id', orderId);
            
          if (error) throw error;
          
          setOrders(prev => prev.map(o => o.id === orderId ? { ...o, [type]: notes } : o));
          toast.success('Notes updated');
      } catch (err) {
          console.error('Error updating notes:', err);
          toast.error('Failed to update notes');
      }
  };

  const deleteOrder = async (orderId) => {
      try {
          const { error } = await supabase.from('orders').delete().eq('id', orderId);
          if (error) throw error;
          setOrders(prev => prev.filter(o => o.id !== orderId));
          toast.success('Order deleted');
      } catch (err) {
          console.error(err);
          toast.error('Failed to delete order');
      }
  }

  return { orders, loading, error, updateOrderStatus, updateOrderPriority, updateOrderNotes, deleteOrder };
};
