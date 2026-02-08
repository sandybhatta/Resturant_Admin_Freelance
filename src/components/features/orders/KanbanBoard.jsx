import React, { useMemo } from 'react';
import { DndContext, DragOverlay, closestCorners, useSensor, useSensors, PointerSensor, TouchSensor } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { format } from 'date-fns';
import { Clock, User, DollarSign, GripVertical } from 'lucide-react';
import { cn } from '../../../utils/cn';
import StatusBadge from '../../common/StatusBadge';

const SortableOrderCard = ({ order, onClick }) => {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: order.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    return (
        <div 
            ref={setNodeRef} 
            style={style} 
            className={cn(
                "bg-white/5 border border-white/5 rounded-xl p-3 mb-3 cursor-pointer group hover:border-primary-500/30 transition-all active:scale-[0.98]",
                isDragging && "opacity-50 grayscale scale-95"
            )}
            onClick={() => onClick(order)}
        >
            <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-2">
                     <span className="font-mono text-[10px] text-gray-500">#{order.id.slice(0, 6)}</span>
                     {order.priority === 'high' && <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.6)]" />}
                </div>
                <div 
                    {...attributes} 
                    {...listeners} 
                    className="text-gray-600 hover:text-white cursor-grab active:cursor-grabbing p-1 -mt-1 -mr-1 touch-none"
                >
                    <GripVertical size={14} />
                </div>
            </div>

            <h4 className="text-white font-medium text-sm mb-1 line-clamp-1 group-hover:text-primary-400 transition-colors">
                {order.profiles?.full_name || order.customer_name || 'Guest'}
            </h4>
            
            <div className="flex items-center gap-2 text-xs text-gray-400 mb-3">
                <Clock size={12} className="text-gray-500" />
                <span>{format(new Date(order.created_at), 'h:mm a')}</span>
                <span className="text-gray-600">•</span>
                <span className="text-gray-400">{order.order_items?.length || 0} items</span>
            </div>

            <div className="flex justify-between items-center pt-2 border-t border-white/5">
                <span className="text-sm font-bold text-white group-hover:text-primary-400 transition-colors">${order.total_amount}</span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full capitalize font-medium
                    ${order.delivery_type === 'delivery' ? 'bg-blue-500/10 text-blue-400' : 'bg-orange-500/10 text-orange-400'}`}>
                    {order.delivery_type}
                </span>
            </div>
        </div>
    );
};

const Column = ({ id, orders, title, color, onOrderClick }) => {
    const { setNodeRef } = useSortable({ id });

    return (
        <div className="flex flex-col h-full min-h-[500px] w-[85vw] sm:w-80 flex-shrink-0 bg-dark-card/50 rounded-xl border border-white/5 snap-center">
            <div className={cn("p-4 border-b border-white/5 flex justify-between items-center sticky top-0 bg-dark-card/95 backdrop-blur-sm z-10 rounded-t-xl", color)}>
                <h3 className="font-bold text-white text-sm uppercase tracking-wider">{title}</h3>
                <span className="bg-white/10 px-2 py-0.5 rounded-full text-xs text-white font-mono">{orders.length}</span>
            </div>
            
            <div ref={setNodeRef} className="flex-1 p-3 overflow-y-auto custom-scrollbar">
                <SortableContext items={orders.map(o => o.id)} strategy={verticalListSortingStrategy}>
                    {orders.map(order => (
                        <SortableOrderCard key={order.id} order={order} onClick={onOrderClick} />
                    ))}
                </SortableContext>
                {orders.length === 0 && (
                    <div className="h-24 flex items-center justify-center border-2 border-dashed border-white/5 rounded-xl text-gray-600 text-sm">
                        Empty
                    </div>
                )}
            </div>
        </div>
    );
};

const KanbanBoard = ({ orders, onStatusChange, onOrderClick }) => {
    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
        useSensor(TouchSensor)
    );

    const columns = [
        { id: 'pending', title: 'Pending', color: 'border-l-4 border-yellow-500' },
        { id: 'confirmed', title: 'Confirmed', color: 'border-l-4 border-blue-500' },
        { id: 'preparing', title: 'Preparing', color: 'border-l-4 border-purple-500' },
        { id: 'ready', title: 'Ready', color: 'border-l-4 border-green-500' },
        { id: 'completed', title: 'Completed', color: 'border-l-4 border-gray-500' },
        // { id: 'cancelled', title: 'Cancelled', color: 'border-l-4 border-red-500' },
    ];

    const ordersByStatus = useMemo(() => {
        const grouped = {};
        columns.forEach(col => grouped[col.id] = []);
        orders.forEach(order => {
            if(grouped[order.status]) {
                grouped[order.status].push(order);
            }
        });
        return grouped;
    }, [orders]);

    const handleDragEnd = (event) => {
        const { active, over } = event;

        if (!over) return;

        const activeId = active.id;
        const overId = over.id;

        // Find the container (status) for the active item
        const activeOrder = orders.find(o => o.id === activeId);
        // If we dropped over a column (which has the status ID) or over an item in that column
        // We need to determine the new status.

        let newStatus = null;
        
        // Check if over is a column
        if (columns.find(c => c.id === overId)) {
            newStatus = overId;
        } else {
            // Over is another item, find its status
            const overOrder = orders.find(o => o.id === overId);
            if (overOrder) {
                newStatus = overOrder.status;
            }
        }

        if (newStatus && activeOrder.status !== newStatus) {
            onStatusChange(activeId, newStatus);
        }
    };

    return (
        <DndContext 
            sensors={sensors} 
            collisionDetection={closestCorners} 
            onDragEnd={handleDragEnd}
        >
            <div className="flex gap-4 overflow-x-auto pb-4 h-[calc(100vh-250px)] snap-x snap-mandatory px-4 md:px-0 -mx-4 md:mx-0">
                {columns.map(col => (
                    <Column 
                        key={col.id} 
                        id={col.id} 
                        title={col.title} 
                        color={col.color}
                        orders={ordersByStatus[col.id] || []} 
                        onOrderClick={onOrderClick}
                    />
                ))}
            </div>
            {/* DragOverlay could be added for better visual feedback */}
        </DndContext>
    );
};

export default KanbanBoard;
