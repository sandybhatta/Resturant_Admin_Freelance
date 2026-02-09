import React, { useState } from 'react';
import Drawer from '../../common/Drawer';
import Button from '../../common/Button';
import StatusBadge from '../../common/StatusBadge';
import ConfirmationModal from '../../common/ConfirmationModal';
import { format } from 'date-fns';
import { 
  User, Phone, MapPin, Clock, CreditCard, ShoppingBag, 
  Printer, XCircle, CheckCircle, ChefHat, Truck, FileText, 
  AlertCircle, StickyNote, Loader2, Package
} from 'lucide-react';
import { cn } from '../../../utils/cn';

const OrderDetailsDrawer = ({ isOpen, onClose, order, onUpdateStatus, onDelete, onUpdatePriority, onUpdateNotes }) => {
  const [adminNote, setAdminNote] = useState(order?.admin_notes || '');
  const [isEditingNote, setIsEditingNote] = useState(false);
  const [isUpdating, setIsUpdating] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  if (!order) return null;

  const steps = [
    { status: 'pending', label: 'Pending', icon: Clock, color: 'bg-yellow-500/20 text-yellow-500' },
    { status: 'preparing', label: 'Preparing', icon: ChefHat, color: 'bg-purple-500/20 text-purple-500' },
    { status: 'ready', label: 'Ready', icon: ShoppingBag, color: 'bg-green-500/20 text-green-500' },
    { status: 'delivered', label: 'Delivered', icon: CheckCircle, color: 'bg-primary-500/20 text-primary-500' },
  ];

  const currentStepIndex = steps.findIndex(s => s.status === order.status);
  const isCancelled = order.status === 'cancelled';

  const handlePrint = () => {
    window.print();
  };

  const handleSaveNote = () => {
      onUpdateNotes(order.id, adminNote, 'admin_notes');
      setIsEditingNote(false);
  };

  const handleDeleteConfirm = () => {
      onDelete(order.id);
      setIsDeleteModalOpen(false);
      onClose();
  };

  return (
    <>
        <Drawer isOpen={isOpen} onClose={onClose} title={`Order #${order.id.slice(0, 8)}`} width="2xl">
        <div className="space-y-8 pb-20">
            
            {/* Header Actions */}
            <div className="flex justify-between items-center">
                <StatusBadge status={order.status} className="text-sm px-3 py-1" />
                <div className="flex gap-2">
                    <Button variant="secondary" size="sm" onClick={handlePrint}>
                        <Printer className="w-4 h-4 mr-2" />
                        Print Receipt
                    </Button>
                    <Button 
                        variant="danger" 
                        size="sm" 
                        onClick={() => setIsDeleteModalOpen(true)}
                    >
                        <XCircle className="w-4 h-4 mr-2" />
                        Delete
                    </Button>
                </div>
            </div>

            {/* Priority & SLA */}
            <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-white/5 rounded-xl border border-white/5">
                    <h4 className="text-gray-400 text-xs uppercase tracking-wider mb-2">Priority</h4>
                    <div className="flex gap-2">
                        {['low', 'normal', 'high'].map((p) => (
                            <button
                                key={p}
                                onClick={() => onUpdatePriority(order.id, p)}
                                className={cn(
                                    "px-3 py-1 rounded-lg text-xs font-medium transition-colors border",
                                    order.priority === p 
                                        ? p === 'high' ? "bg-red-500 text-white border-red-500" : p === 'low' ? "bg-green-500 text-white border-green-500" : "bg-primary-500 text-black border-primary-500"
                                        : "border-white/10 text-gray-400 hover:bg-white/5"
                                )}
                            >
                                {p.charAt(0).toUpperCase() + p.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>
                
                <div className="p-4 bg-white/5 rounded-xl border border-white/5">
                    <h4 className="text-gray-400 text-xs uppercase tracking-wider mb-2">Order Time</h4>
                    <div className="flex items-center gap-2 text-white">
                        <Clock className="w-5 h-5 text-primary-400" />
                        <span className="font-mono text-lg">{format(new Date(order.created_at), 'p')}</span>
                        <span className="text-gray-500 text-sm">({format(new Date(order.created_at), 'PP')})</span>
                    </div>
                </div>
            </div>


            {/* Timeline */}
            {!isCancelled && (
                <div className="relative">
                    <div className="absolute left-0 top-1/2 w-full h-0.5 bg-white/10 -z-10" />
                    <div className="flex justify-between">
                        {steps.map((step, index) => {
                            const Icon = step.icon;
                            const isCompleted = index <= currentStepIndex;
                            const isCurrent = index === currentStepIndex;
                            
                            return (
                                <div key={step.status} className="flex flex-col items-center gap-2 bg-dark-bg px-2">
                                    <div className={cn(
                                        "w-10 h-10 rounded-full flex items-center justify-center transition-all",
                                        isCompleted ? step.color : "bg-white/5 text-gray-500",
                                        isCurrent && "ring-2 ring-primary-500 ring-offset-2 ring-offset-dark-bg"
                                    )}>
                                        <Icon className="w-5 h-5" />
                                    </div>
                                    <span className={cn(
                                        "text-xs font-medium",
                                        isCompleted ? "text-white" : "text-gray-600"
                                    )}>{step.label}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Customer Info */}
            <div className="space-y-4">
                <h3 className="text-lg font-bold text-white border-b border-white/10 pb-2">Customer Details</h3>
                <div className="space-y-3">
                <div className="flex items-center gap-3 text-gray-300">
                    <User className="w-4 h-4 text-gray-500" />
                    <span>{order.profiles?.full_name || order.customer_name || 'Guest User'}</span>
                </div>
                <div className="flex items-center gap-3 text-gray-300">
                    <Phone className="w-4 h-4 text-gray-500" />
                    <span>{order.profiles?.phone || order.phone || 'N/A'}</span>
                </div>
                
                {/* Delivery Type & Address Logic */}
                <div className="flex items-center gap-3 text-gray-300">
                    <Truck className="w-4 h-4 text-gray-500" />
                    <span className="capitalize">{order.delivery_type || 'Dine-in'}</span>
                </div>

                {order.delivery_type === 'delivery' && (
                    <div className="flex items-center gap-3 text-gray-300">
                        <MapPin className="w-4 h-4 text-gray-500" />
                        <span>{order.address || order.delivery_address || 'No Address Provided'}</span>
                    </div>
                )}
                </div>
            </div>

            {/* Order Summary */}
            <div className="space-y-4">
                <h3 className="text-lg font-bold text-white border-b border-white/10 pb-2">Payment Info</h3>
                <div className="space-y-3">
                <div className="flex justify-between text-gray-300">
                    <span>Method</span>
                    <span className="capitalize">{order.payment_method || 'Cash'}</span>
                </div>
                <div className="flex justify-between text-gray-300">
                    <span>Payment Status</span>
                    <span className={cn(
                        "px-2 py-0.5 rounded-full text-xs font-medium",
                        order.payment_status === 'paid' ? "bg-green-500/10 text-green-400" : "bg-yellow-500/10 text-yellow-400"
                    )}>{order.payment_status || 'Pending'}</span>
                </div>
                <div className="flex justify-between text-white font-bold text-lg pt-2 border-t border-white/10">
                    <span>Total</span>
                    <span className="text-primary-400">${order.total_amount}</span>
                </div>
                </div>
            </div>
            </div>

            {/* Order Items */}
            <div>
            <h3 className="text-lg font-bold text-white border-b border-white/10 pb-4 mb-4">Items Ordered</h3>
            <div className="space-y-3">
                {order.order_items && order.order_items.length > 0 ? (
                    order.order_items.map((item, i) => (
                        <div key={i} className="flex justify-between items-center p-3 rounded-lg bg-white/5">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded bg-white/10 flex items-center justify-center text-xs font-bold text-white">
                                    {item.quantity}x
                                </div>
                                <div>
                                    <p className="text-white font-medium">{item.menu_item?.name || 'Unknown Item'}</p>
                                    <p className="text-xs text-gray-500">${item.price} / unit</p>
                                </div>
                            </div>
                            <span className="text-white font-bold">${(item.quantity * item.price).toFixed(2)}</span>
                        </div>
                    ))
                ) : (
                    <p className="text-gray-500 italic">No items found for this order.</p>
                )}
                
                {/* Coupon / Discount Section */}
                {order.coupon_code && (
                    <div className="mt-4 p-3 border border-dashed border-green-500/30 bg-green-500/5 rounded-lg flex justify-between items-center">
                        <div className="flex items-center gap-2">
                            <span className="text-green-400">🏷️</span>
                            <div>
                                <p className="text-sm font-bold text-green-400">Coupon Applied: {order.coupon_code}</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
            </div>
            
            {/* Admin Notes */}
            <div className="bg-yellow-500/5 border border-yellow-500/20 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-3">
                    <StickyNote className="w-5 h-5 text-yellow-500" />
                    <h3 className="text-lg font-bold text-yellow-100">Admin Notes</h3>
                </div>
                {isEditingNote ? (
                    <div className="space-y-3">
                        <textarea 
                            className="w-full bg-black/20 border border-yellow-500/30 rounded-lg p-3 text-white text-sm focus:outline-none focus:border-yellow-500/50"
                            rows={3}
                            value={adminNote}
                            onChange={(e) => setAdminNote(e.target.value)}
                            placeholder="Internal notes about this order..."
                        />
                        <div className="flex justify-end gap-2">
                            <Button variant="ghost" size="sm" onClick={() => setIsEditingNote(false)}>Cancel</Button>
                            <Button size="sm" onClick={handleSaveNote}>Save Note</Button>
                        </div>
                    </div>
                ) : (
                    <div 
                        onClick={() => setIsEditingNote(true)}
                        className="cursor-pointer hover:bg-white/5 p-2 rounded-lg transition-colors min-h-[60px]"
                    >
                        {order.admin_notes ? (
                            <p className="text-gray-300 text-sm whitespace-pre-wrap">{order.admin_notes}</p>
                        ) : (
                            <p className="text-gray-500 text-sm italic">Click to add internal notes...</p>
                        )}
                    </div>
                )}
            </div>


            {/* Actions Bar */}
            <div className="fixed bottom-0 left-0 w-full bg-dark-bg border-t border-white/10 p-4 flex gap-3 justify-end z-20">
                {order.status !== 'cancelled' && (
                    <Button 
                        variant="danger" 
                        onClick={() => {
                            setIsUpdating('cancelled');
                            onUpdateStatus(order.id, 'cancelled').finally(() => setIsUpdating(null));
                        }}
                        disabled={!!isUpdating}
                        className="mr-auto"
                    >
                    {isUpdating === 'cancelled' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <XCircle className="w-4 h-4 mr-2" />}
                    Cancel Order
                    </Button>
                )}

                {order.status === 'pending' && (
                    <Button 
                        onClick={() => {
                            setIsUpdating('preparing');
                            onUpdateStatus(order.id, 'preparing').finally(() => setIsUpdating(null));
                        }} 
                        disabled={!!isUpdating}
                        className="bg-purple-600 hover:bg-purple-700"
                    >
                        {isUpdating === 'preparing' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <ChefHat className="w-4 h-4 mr-2" />}
                        Accept & Prepare
                    </Button>
                )}
                
                {order.status === 'preparing' && (
                    <Button 
                        onClick={() => {
                            setIsUpdating('ready');
                            onUpdateStatus(order.id, 'ready').finally(() => setIsUpdating(null));
                        }} 
                        disabled={!!isUpdating}
                        className="bg-green-600 hover:bg-green-700"
                    >
                        {isUpdating === 'ready' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Package className="w-4 h-4 mr-2" />}
                        Mark Ready
                    </Button>
                )}

                {order.status === 'ready' && (
                    <Button 
                        onClick={() => {
                            setIsUpdating('delivered');
                            onUpdateStatus(order.id, 'delivered').finally(() => setIsUpdating(null));
                        }} 
                        disabled={!!isUpdating}
                        className="bg-primary-600 hover:bg-primary-700"
                    >
                        {isUpdating === 'delivered' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Truck className="w-4 h-4 mr-2" />}
                        Mark Delivered
                    </Button>
                )}
            </div>

        </div>
        </Drawer>

        <ConfirmationModal 
            isOpen={isDeleteModalOpen}
            onClose={() => setIsDeleteModalOpen(false)}
            onConfirm={handleDeleteConfirm}
            title="Delete Order"
            message={`Are you sure you want to permanently delete order #${order.id.slice(0, 8)}? This action cannot be undone.`}
            confirmText="Delete Order"
            type="danger"
        />
    </>
  );
};

export default OrderDetailsDrawer;
