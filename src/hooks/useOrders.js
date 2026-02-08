import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { toast } from 'react-hot-toast';
import useSound from 'use-sound'; // Optional, might need to install

export const useOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Sounds
  const [playNewOrder] = useSound('/sounds/new-order.mp3', { volume: 0.5 }); // Ensure this file exists or use a purely frontend alert for now if file missing

  const fetchOrders = async () => {
    try {
      setLoading(true);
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
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();

    // Realtime subscription
    const subscription = supabase
      .channel('orders_channel_advanced')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const newOrder = payload.new;
             toast.success(`New order received! #${newOrder.id.slice(0,6)}`, {
                 duration: 5000,
                 icon: '🔔'
             });
             // playNewOrder(); // Uncomment if sound file is added
             fetchOrders(); 
          } else if (payload.eventType === 'UPDATE') {
             setOrders((prev) => prev.map(order => order.id === payload.new.id ? { ...order, ...payload.new } : order));
          } else if (payload.eventType === 'DELETE') {
             setOrders((prev) => prev.filter(order => order.id !== payload.old.id));
          }
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log('✅ Realtime connection established for orders');
          toast.success('Live updates active');
        } else if (status === 'CHANNEL_ERROR') {
          console.error('❌ Realtime connection error');
          toast.error('Connection error: Live updates unavailable');
        } else if (status === 'TIMED_OUT') {
          console.error('❌ Realtime connection timed out');
        } else if (status === 'CLOSED') {
          console.log('Realtime connection closed');
        }
      });

    return () => {
      supabase.removeChannel(subscription);
    };
  }, []);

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
