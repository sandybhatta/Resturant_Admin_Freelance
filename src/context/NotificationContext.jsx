import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { toast } from 'react-hot-toast';
import useSound from 'use-sound';
import { useAuth } from '../hooks/useAuth';

const NotificationContext = createContext();

export const useNotifications = () => {
    return useContext(NotificationContext);
};

export const NotificationProvider = ({ children }) => {
    const [unreadOrders, setUnreadOrders] = useState(0);
    const [unreadReservations, setUnreadReservations] = useState(0);
    const { user } = useAuth();
    
    // Triggers for forcing re-fetches in hooks
    const [orderUpdateTrigger, setOrderUpdateTrigger] = useState(Date.now());
    const [reservationUpdateTrigger, setReservationUpdateTrigger] = useState(Date.now());
    
    // Optional: Sound hooks
    const [playNewOrder, { stop }] = useSound('/sounds/new-order.mp3', { volume: 0.5, interrupt: true });

    const safePlaySound = () => {
        try {
            playNewOrder();
        } catch (error) {
            console.warn("Audio playback failed:", error);
        }
    };
    
    // Subscribe to realtime updates
    useEffect(() => {
        if (!user) return;

        const channel = supabase
            .channel('global_notifications')
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'orders' },
                (payload) => {
                    // Always trigger an update for the data hooks
                    setOrderUpdateTrigger(Date.now());

                    if (payload.eventType === 'INSERT') {
                        setUnreadOrders((prev) => prev + 1);
                        safePlaySound();
                        toast.custom((t) => (
                            <div className="bg-dark-card border border-primary-500/50 p-4 rounded-xl shadow-2xl flex items-center gap-4 cursor-pointer" onClick={() => toast.dismiss(t.id)}>
                                <div className="bg-primary-500/20 p-2 rounded-full text-primary-400">
                                    🍔
                                </div>
                                <div>
                                    <h4 className="font-bold text-white">New Order Received!</h4>
                                    <p className="text-sm text-gray-400">Order #{payload.new.id.slice(0, 6)}</p>
                                </div>
                            </div>
                        ), { duration: 5000 });
                    }
                }
            )
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'reservations' },
                (payload) => {
                    // Always trigger an update for the data hooks
                    setReservationUpdateTrigger(Date.now());

                    if (payload.eventType === 'INSERT') {
                        setUnreadReservations((prev) => prev + 1);
                        safePlaySound(); 
                        toast.custom((t) => (
                            <div className="bg-dark-card border border-purple-500/50 p-4 rounded-xl shadow-2xl flex items-center gap-4 cursor-pointer" onClick={() => toast.dismiss(t.id)}>
                                <div className="bg-purple-500/20 p-2 rounded-full text-purple-400">
                                    📅
                                </div>
                                <div>
                                    <h4 className="font-bold text-white">New Reservation!</h4>
                                    <p className="text-sm text-gray-400">{payload.new.full_name}</p>
                                </div>
                            </div>
                        ), { duration: 5000 });
                    }
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [user]);

    const markOrdersAsRead = () => setUnreadOrders(0);
    const markReservationsAsRead = () => setUnreadReservations(0);

    return (
        <NotificationContext.Provider value={{ 
            unreadOrders, 
            unreadReservations, 
            markOrdersAsRead, 
            markReservationsAsRead,
            orderUpdateTrigger,
            reservationUpdateTrigger
        }}>
            {children}
        </NotificationContext.Provider>
    );
};
