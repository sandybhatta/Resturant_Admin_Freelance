import React from 'react';
import { useOrders } from '../../../hooks/useOrders';
import GlassCard from '../../common/GlassCard';
import StatusBadge from '../../common/StatusBadge';
import Button from '../../common/Button';
import { Clock, ChefHat, ArrowLeft, CheckCircle } from 'lucide-react';
import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { cn } from '../../../utils/cn';

const KitchenOrderCard = ({ order, onUpdateStatus }) => {
    const isPreparing = order.status === 'preparing';
    const elapsedTime = (new Date() - new Date(order.created_at)) / 1000 / 60; // minutes
    
    let timerColor = 'text-green-500';
    if (elapsedTime > 20) timerColor = 'text-red-500';
    else if (elapsedTime > 10) timerColor = 'text-yellow-500';

    return (
        <div className={cn(
            "bg-dark-card border rounded-xl p-4 flex flex-col justify-between h-full",
            isPreparing ? "border-purple-500/50 shadow-lg shadow-purple-500/10" : "border-white/10"
        )}>
            <div>
                <div className="flex justify-between items-start mb-4">
                    <span className="font-mono text-xl font-bold text-white">#{order.id.slice(0, 4)}</span>
                    <div className="flex flex-col items-end">
                        <span className={cn("font-bold text-lg flex items-center gap-1", timerColor)}>
                            <Clock className="w-4 h-4" />
                            {Math.floor(elapsedTime)}m
                        </span>
                        <span className="text-gray-500 text-xs">{format(new Date(order.created_at), 'h:mm a')}</span>
                    </div>
                </div>

                <div className="space-y-3 mb-6">
                    {order.order_items?.map((item, i) => (
                        <div key={i} className="flex gap-3 text-lg">
                            <span className="font-bold text-primary-400 min-w-[30px]">{item.quantity}x</span>
                            <span className="text-gray-200">{item.menu_item?.name || 'Item Name'}</span>
                             {/* Notes would go here */}
                        </div>
                    ))}
                    {!order.order_items?.length && <p className="text-gray-500 italic">No items list avl.</p>}
                </div>
                
                {order.kitchen_notes && (
                    <div className="mb-4 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                        <p className="text-yellow-200 text-sm font-medium">⚠️ {order.kitchen_notes}</p>
                    </div>
                )}
            </div>

            <div className="mt-auto">
                 {order.status === 'confirmed' && (
                     <Button 
                        className="w-full bg-purple-600 hover:bg-purple-700 h-12 text-lg"
                        onClick={() => onUpdateStatus(order.id, 'preparing')}
                     >
                         Start Cooking <ChefHat className="ml-2" />
                     </Button>
                 )}
                 {order.status === 'preparing' && (
                     <Button 
                        className="w-full bg-green-600 hover:bg-green-700 h-12 text-lg"
                        onClick={() => onUpdateStatus(order.id, 'ready')}
                     >
                         Ready to Serve <CheckCircle className="ml-2" />
                     </Button>
                 )}
            </div>
        </div>
    );
};

const KitchenView = () => {
    const { orders, loading, updateOrderStatus } = useOrders();
    const navigate = useNavigate();

    // Only show active orders for kitchen
    const activeOrders = orders.filter(o => ['confirmed', 'preparing'].includes(o.status))
        .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));

    return (
        <div className="min-h-screen bg-dark-bg p-4 md:p-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 md:mb-8">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 w-full md:w-auto">
                    <Button variant="secondary" onClick={() => navigate('/admin/orders')} className="self-start">
                        <ArrowLeft className="mr-2" /> Back
                    </Button>
                    <h1 className="text-2xl md:text-3xl font-bold text-white flex items-center gap-2 md:gap-3">
                        <ChefHat className="text-primary-500 w-6 h-6 md:w-8 md:h-8" />
                        Kitchen Display
                    </h1>
                </div>
                <div className="flex items-center justify-between w-full md:w-auto md:block text-right bg-white/5 md:bg-transparent p-3 md:p-0 rounded-lg md:rounded-none">
                    <p className="text-emerald-400 font-bold text-lg md:text-xl">{activeOrders.length} Active</p>
                    <div className="flex items-center gap-1 md:block">
                         <Clock className="text-gray-500 inline mr-1 w-3 h-3 md:w-4 md:h-4" />
                         <span className="text-gray-500 text-sm md:text-base">{format(new Date(), 'p')}</span>
                    </div>
                </div>
            </div>

            {loading ? (
                <div className="text-white text-center py-10">Loading orders...</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
                    {activeOrders.map(order => (
                        <div key={order.id} className="h-full">
                            <KitchenOrderCard order={order} onUpdateStatus={updateOrderStatus} />
                        </div>
                    ))}
                    {activeOrders.length === 0 && (
                        <div className="col-span-full flex flex-col items-center justify-center py-20 text-gray-500 opacity-50">
                            <ChefHat className="w-16 h-16 md:w-24 md:h-24 mb-4" />
                            <p className="text-lg md:text-2xl">All caught up! No active orders.</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default KitchenView;
