import React, { useState, useEffect } from 'react';
import DataTable from '../components/common/DataTable';
import StatusBadge from '../components/common/StatusBadge';
import { useOrders } from '../hooks/useOrders';
import { format } from 'date-fns';
import { Eye, Clock, LayoutGrid, List, Filter, ChefHat, Bell, ChevronLeft, ChevronRight, User } from 'lucide-react';
import Button from '../components/common/Button';
import OrderDetailsDrawer from '../components/features/orders/OrderDetailsDrawer';
import KanbanBoard from '../components/features/orders/KanbanBoard';
import Input from '../components/common/Input';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../context/NotificationContext';

const Orders = () => {
    const { orders, loading, updateOrderStatus, updateOrderPriority, updateOrderNotes, deleteOrder } = useOrders();
    const { markOrdersAsRead } = useNotifications();
    const [search, setSearch] = useState('');

    useEffect(() => {
        markOrdersAsRead();
    }, []);
    const [viewMode, setViewMode] = useState('table'); // 'table' | 'kanban'
    const [activeTab, setActiveTab] = useState('all');
    const [selectedOrderId, setSelectedOrderId] = useState(null); // Changed from selectedOrder object to ID
    const navigate = useNavigate();

    // Stats for "Live Feed" look
    const pendingCount = orders.filter(o => o.status === 'pending').length;

    const filteredOrders = orders.filter(order => {
        const matchesSearch = 
            order.id?.toLowerCase().includes(search.toLowerCase()) || 
            order.profiles?.full_name?.toLowerCase().includes(search.toLowerCase()) ||
            order.customer_name?.toLowerCase().includes(search.toLowerCase());
        
        const matchesTab = activeTab === 'all' || order.status === activeTab;

        return matchesSearch && matchesTab;
    });

    // Derive selected order from the live orders array
    const selectedOrder = orders.find(o => o.id === selectedOrderId) || null;

    const columns = [
        { key: 'id', header: 'Order ID', render: (row) => (
            <div className="flex flex-col">
                <span className="font-mono text-xs text-gray-400">#{row.id.slice(0, 8)}</span>
                {row.priority === 'high' && <span className="text-[10px] text-red-500 font-bold uppercase">High Priority</span>}
            </div>
        ) },
        { key: 'customer', header: 'Customer', render: (row) => (
            <div className="flex flex-col">
                <span className="text-white font-medium">{row.profiles?.full_name || row.customer_name || 'Guest'}</span>
                <span className="text-xs text-gray-500">{row.profiles?.phone || row.phone}</span>
            </div>
        ) },
        { key: 'delivery_type', header: 'Type', render: (row) => <span className="capitalize text-gray-400">{row.delivery_type}</span> },
        { key: 'total_amount', header: 'Total', render: (row) => <span className="text-primary-400 font-bold">${row.total_amount}</span>, sortable: true },
        { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> },
        { key: 'created_at', header: 'Date', render: (row) => (
            <div className="flex items-center gap-1 text-xs text-gray-500">
                <Clock className="w-3 h-3" />
                {format(new Date(row.created_at), 'MMM d, p')}
            </div>
        ), sortable: true },
        { key: 'actions', header: 'Actions', render: (row) => (
            <Button 
                variant="secondary" 
                size="sm"
                onClick={() => setSelectedOrderId(row.id)}
            >
                <Eye className="w-4 h-4 mr-1" />
                View
            </Button>
        ) }
    ];

    const tabs = [
        { id: 'all', label: 'All Orders' },
        { id: 'pending', label: 'Pending' },
        { id: 'preparing', label: 'Preparing' },
        { id: 'ready', label: 'Ready' },
        { id: 'delivered', label: 'Delivered' },
        { id: 'cancelled', label: 'Cancelled' },
    ];

    // Priority color logic for Live Feed
    const getPriorityColor = (count) => {
        if(count > 5) return "bg-red-500 animate-pulse";
        if(count > 0) return "bg-green-500";
        return "bg-gray-500";
    }

    const handleTabChange = (direction) => {
        const currentIndex = tabs.findIndex(t => t.id === activeTab);
        let newIndex;

        if (direction === 'next') {
            newIndex = currentIndex < tabs.length - 1 ? currentIndex + 1 : 0; // Wrap to start
        } else {
            newIndex = currentIndex > 0 ? currentIndex - 1 : tabs.length - 1; // Wrap to end
        }

        setActiveTab(tabs[newIndex].id);
    };

    const currentTabObj = tabs.find(t => t.id === activeTab);

    return (
        <div className="space-y-6">
            
            {/* Live Feed Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-dark-card border border-white/5 p-4 rounded-xl">
                 <div className="flex items-center gap-4">
                     <div className={`w-3 h-3 rounded-full flex-shrink-0 ${getPriorityColor(pendingCount)}`} />
                     <div>
                         <h2 className="text-white font-bold flex items-center gap-2">
                             LIVE ORDERS 
                             {pendingCount > 0 && <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">{pendingCount} Pending</span>}
                         </h2>
                         <p className="text-gray-400 text-xs">Real-time order updates enabled</p>
                     </div>
                 </div>
                 <div className="flex gap-3 w-full sm:w-auto">
                     <Button 
                        variant="outline" 
                        onClick={() => navigate('/admin/kitchen')}
                        className="w-full sm:w-auto border-primary-500/50 text-white hover:bg-primary-500/10 justify-center"
                     >
                         <ChefHat className="w-4 h-4 mr-2 text-primary-400" />
                         Kitchen View
                     </Button>
                 </div>
            </div>

            <div className="flex flex-col gap-4">
                {/* View Toggles & Tabs Container */}
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                    {/* View Toggles */}
                    <div className="flex items-center bg-white/5 rounded-lg border border-white/5 p-1 self-start">
                        <button 
                            onClick={() => setViewMode('table')}
                            className={`p-2 rounded-md transition-all ${viewMode === 'table' ? 'bg-primary-500 text-black shadow' : 'text-gray-400 hover:text-white'}`}
                        >
                            <List size={20} />
                        </button>
                        <button 
                            onClick={() => setViewMode('kanban')}
                            className={`p-2 rounded-md transition-all ${viewMode === 'kanban' ? 'bg-primary-500 text-black shadow' : 'text-gray-400 hover:text-white'}`}
                        >
                            <LayoutGrid size={20} />
                        </button>
                        <div className="w-[1px] h-6 bg-white/10 mx-1" />
                        <span className="text-xs text-gray-500 font-medium uppercase px-2">View</span>
                    </div>
                    
                    {/* Compact Single Tab View (Carousel) */}
                    <div className="w-full lg:w-auto flex items-center justify-between gap-2 bg-dark-card border border-white/5 rounded-xl p-1 relative shadow-inset">
                        {/* Prev Arrow */}
                        <button 
                            className="p-3 rounded-lg bg-dark-bg border border-white/10 text-white hover:bg-white/10 active:scale-95 transition-all flex-shrink-0 z-10 shadow-lg"
                            onClick={() => handleTabChange('prev')}
                            aria-label="Previous tab"
                        >
                            <ChevronLeft size={18} />
                        </button>
                        
                        {/* Active Tab Display */}
                        <div className="flex-1 text-center">
                            <span className="inline-flex items-center justify-center gap-2 px-6 py-2 rounded-lg bg-primary-500 text-black font-bold shadow-lg shadow-primary-500/20 text-sm whitespace-nowrap min-w-[140px]">
                                {currentTabObj?.label}
                                {currentTabObj?.id === 'pending' && pendingCount > 0 && (
                                    <span className="bg-black/20 text-black text-[10px] px-1.5 py-0.5 rounded-full">
                                        {pendingCount}
                                    </span>
                                )}
                            </span>
                        </div>

                        {/* Next Arrow */}
                        <button 
                            className="p-3 rounded-lg bg-dark-bg border border-white/10 text-white hover:bg-white/10 active:scale-95 transition-all flex-shrink-0 z-10 shadow-lg"
                             onClick={() => handleTabChange('next')}
                             aria-label="Next tab"
                        >
                            <ChevronRight size={18} />
                        </button>
                    </div>
                </div>
            </div>

            {viewMode === 'table' ? (
                <>
                    {/* Desktop Table View */}
                    <div className="hidden md:block">
                        <DataTable 
                            columns={columns} 
                            data={filteredOrders} 
                            isLoading={loading}
                            onSearch={setSearch}
                            searchPlaceholder="Search order ID or customer..."
                        />
                    </div>

                    {/* Mobile Card View */}
                    <div className="md:hidden space-y-4">
                        <Input 
                            placeholder="Search orders..." 
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="mb-4"
                        />
                        {filteredOrders.map(order => (
                            <div key={order.id} className="bg-dark-card border border-white/5 rounded-xl p-4 flex flex-col gap-3" onClick={() => setSelectedOrderId(order.id)}>
                                <div className="flex justify-between items-start">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-primary-400 font-bold border border-white/10">
                                            {order.profiles?.full_name ? order.profiles.full_name.charAt(0).toUpperCase() : <User className="w-5 h-5 text-gray-400" />}
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-white text-sm">{order.profiles?.full_name || order.customer_name || 'Guest'}</h4>
                                            <span className="font-mono text-[10px] text-gray-500">#{order.id.slice(0, 8)}</span>
                                        </div>
                                    </div>
                                    <StatusBadge status={order.status} />
                                </div>
                                
                                <div className="flex justify-between items-center bg-white/5 p-3 rounded-lg">
                                    <div className="flex flex-col">
                                        <span className="text-[10px] text-gray-400 uppercase tracking-wider">Total</span>
                                        <span className="text-lg font-bold text-white">${order.total_amount}</span>
                                    </div>
                                    <div className="flex flex-col items-end">
                                        <span className="text-[10px] text-gray-400 uppercase tracking-wider">Type</span>
                                        <span className="text-sm text-gray-300 capitalize flex items-center gap-1">
                                            {order.delivery_type === 'delivery' ? '🛵' : '🥡'} {order.delivery_type}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex justify-between items-center text-xs text-gray-500 border-t border-white/5 pt-3">
                                    <span className="flex items-center gap-1">
                                        <Clock className="w-3 h-3" /> 
                                        {format(new Date(order.created_at), 'MMM d, h:mm a')}
                                    </span>
                                    <Button variant="ghost" size="sm" className="h-auto py-1 px-2 text-primary-400 hover:text-primary-300 hover:bg-primary-500/10">
                                        Details <Eye className="w-3 h-3 ml-1" />
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            ) : (
                <KanbanBoard 
                    orders={filteredOrders} 
                    onStatusChange={updateOrderStatus} 
                    onOrderClick={(order) => setSelectedOrderId(order.id)} 
                />
            )}

            <OrderDetailsDrawer 
                isOpen={!!selectedOrderId}
                onClose={() => setSelectedOrderId(null)}
                order={selectedOrder}
                onUpdateStatus={updateOrderStatus}
                onDelete={deleteOrder}
                onUpdatePriority={updateOrderPriority}
                onUpdateNotes={updateOrderNotes}
            />
        </div>
    );
};

export default Orders;
