import React, { useState } from 'react';
import DataTable from '../components/common/DataTable';
import Button from '../components/common/Button';
import { Plus, Trash2, Power, ChevronLeft, ChevronRight, Edit2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCoupons } from '../hooks/useCoupons';
import CouponDrawer from '../components/features/coupons/CouponDrawer';
import ConfirmationModal from '../components/common/ConfirmationModal';
import StatusBadge from '../components/common/StatusBadge';
import { format } from 'date-fns';

const Coupons = () => {
    const { coupons, loading, createCoupon, updateCoupon, toggleStatus, deleteCoupon } = useCoupons();
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [editingCoupon, setEditingCoupon] = useState(null);
    const [search, setSearch] = useState('');
    
    // Confirmation State
    const [confirmModal, setConfirmModal] = useState({
        isOpen: false,
        title: '',
        message: '',
        onConfirm: null,
        loading: false
    });

    const filteredCoupons = coupons.filter(coupon => 
        coupon.code.toLowerCase().includes(search.toLowerCase())
    );

    const handleCreate = () => {
        setEditingCoupon(null);
        setIsDrawerOpen(true);
    };

    const handleEdit = (coupon) => {
        setEditingCoupon(coupon);
        setIsDrawerOpen(true);
    };

    const handleDelete = (id) => {
        setConfirmModal({
            isOpen: true,
            title: 'Delete Coupon',
            message: 'Are you sure you want to delete this coupon? This action cannot be undone.',
            onConfirm: async () => {
                setConfirmModal(prev => ({ ...prev, loading: true }));
                await deleteCoupon(id);
                setConfirmModal(prev => ({ ...prev, isOpen: false, loading: false }));
            }
        });
    };

    const handleSave = async (data) => {
        if (editingCoupon) {
            return await updateCoupon(editingCoupon.id, data);
        } else {
            return await createCoupon(data);
        }
    };

    const columns = [
        { key: 'code', header: 'Code', sortable: true, render: (row) => (
             <div className="bg-white/10 px-3 py-1 rounded-lg border-dashed border border-white/20 inline-block font-mono text-primary-400 font-bold tracking-wider">
                 {row.code}
             </div>
        )},
        { key: 'discount', header: 'Discount', sortable: true, render: (row) => (
             <div className="text-white">
                 <span className="font-bold">{row.discount_percentage}% OFF</span>
                 <span className="text-xs text-gray-500 block">Up to ${row.max_discount}</span>
             </div>
        )},
        { key: 'expiry', header: 'Expires', sortable: true, render: (row) => (
            <span className={new Date(row.expiry_date) < new Date() ? "text-red-400 font-medium" : "text-gray-300"}>
                {format(new Date(row.expiry_date), 'MMM d, yyyy')}
            </span>
        )},
        { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.is_active ? 'active' : 'inactive'} /> },
        { key: 'actions', header: 'Actions', render: (row) => (
             <div className="flex gap-2">
                 <Button 
                    size="icon" 
                    variant="ghost" 
                    className={row.is_active ? "text-green-400 hover:text-green-300" : "text-gray-500"}
                    onClick={() => toggleStatus(row.id, row.is_active)}
                    title={row.is_active ? "Deactivate" : "Activate"}
                >
                     <Power className="w-4 h-4" />
                 </Button>
                 <Button size="icon" variant="ghost" onClick={() => handleEdit(row)} className="text-blue-400 hover:text-blue-300">
                     <Edit2 className="w-4 h-4" />
                 </Button>
                 <Button size="icon" variant="ghost" onClick={() => handleDelete(row.id)}>
                     <Trash2 className="w-4 h-4 text-red-400" />
                 </Button>
             </div>
        )}
    ];

    // Mobile View State
    const mobileColumns = ['code', 'discount', 'expiry', 'status', 'actions'];
    const [mobileColIndex, setMobileColIndex] = useState(0);

    const nextColumn = () => setMobileColIndex(prev => (prev + 1) % mobileColumns.length);
    const prevColumn = () => setMobileColIndex(prev => (prev - 1 + mobileColumns.length) % mobileColumns.length);
    const currentMobileColumn = mobileColumns[mobileColIndex];

    return (
        <div className="space-y-6 h-[calc(100vh-100px)] flex flex-col">
             <div className="flex justify-between items-center flex-shrink-0">
                <h1 className="text-2xl font-bold text-white">Coupons</h1>
                <Button onClick={handleCreate}>
                    <Plus className="w-4 h-4 mr-2" />
                    <span className="hidden sm:inline">Create Coupon</span>
                    <span className="sm:hidden">Create</span>
                </Button>
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block flex-1 overflow-hidden bg-dark-card rounded-xl border border-white/5">
                <DataTable 
                    columns={columns}
                    data={filteredCoupons}
                    isLoading={loading}
                    onSearch={setSearch}
                    searchPlaceholder="Search coupon code..."
                    pagination={true}
                />
            </div>

            {/* Mobile Column View */}
            <div className="md:hidden flex-1 flex flex-col min-h-0">
                {/* Mobile Search */}
                <div className="mb-4">
                     <input 
                        type="text" 
                        placeholder="Search coupons..." 
                        value={search}
                        className="w-full pl-4 pr-4 py-3 bg-dark-card border border-white/10 rounded-xl text-white placeholder-gray-500 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500/50"
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                {/* Mobile Column Navigation */}
                <div className="flex items-center justify-between bg-dark-card p-3 rounded-xl border border-white/5 mb-4 shadow-lg sticky top-0 z-10">
                    <button onClick={prevColumn} className="p-2 rounded-full hover:bg-white/10 text-gray-400 active:scale-95 transition-all">
                        <ChevronLeft className="w-5 h-5" />
                    </button>
                    <span className="font-bold text-white uppercase tracking-wider text-sm">
                        {currentMobileColumn}
                    </span>
                    <button onClick={nextColumn} className="p-2 rounded-full hover:bg-white/10 text-gray-400 active:scale-95 transition-all">
                        <ChevronRight className="w-5 h-5" />
                    </button>
                </div>

                {/* Mobile List Content */}
                <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar pb-20">
                    <AnimatePresence mode='wait'>
                        <motion.div
                            key={currentMobileColumn}
                            initial={{ opacity: 0, x: 10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -10 }}
                            className="space-y-3"
                        >
                            {filteredCoupons.map((coupon) => (
                                <div key={coupon.id} className="p-4 rounded-xl border border-white/5 bg-dark-card flex items-center min-h-[80px]">
                                    
                                    {currentMobileColumn === 'code' && (
                                        <div className="w-full">
                                            <div className="bg-white/10 px-3 py-2 rounded-lg border-dashed border border-white/20 inline-block font-mono text-primary-400 font-bold tracking-wider text-lg">
                                                {coupon.code}
                                            </div>
                                        </div>
                                    )}

                                    {currentMobileColumn === 'discount' && (
                                        <div className="w-full">
                                            <p className="font-bold text-white text-lg">{coupon.discount_percentage}% OFF</p>
                                            <p className="text-sm text-gray-500">Up to <span className="text-white">${coupon.max_discount}</span></p>
                                        </div>
                                    )}

                                    {currentMobileColumn === 'expiry' && (
                                        <div className="w-full flex justify-between items-center">
                                            <span className="text-gray-400 text-sm">Expires:</span>
                                            <span className={`font-medium ${new Date(coupon.expiry_date) < new Date() ? "text-red-400" : "text-white"}`}>
                                                {format(new Date(coupon.expiry_date), 'MMM d, yyyy')}
                                            </span>
                                        </div>
                                    )}

                                    {currentMobileColumn === 'status' && (
                                        <div className="w-full flex justify-between items-center">
                                            <span className="text-gray-400 text-sm">Status:</span>
                                            <StatusBadge status={coupon.is_active ? 'active' : 'inactive'} />
                                        </div>
                                    )}

                                    {currentMobileColumn === 'actions' && (
                                        <div className="w-full flex justify-end gap-3">
                                            <Button 
                                                size="sm" 
                                                variant="ghost" 
                                                className={coupon.is_active ? "bg-green-500/10 text-green-400" : "bg-gray-500/10 text-gray-400"}
                                                onClick={() => toggleStatus(coupon.id, coupon.is_active)}
                                            >
                                                <Power className="w-4 h-4 mr-2" />
                                                {coupon.is_active ? "Deactivate" : "Activate"}
                                            </Button>
                                            <Button size="sm" variant="ghost" onClick={() => handleEdit(coupon)} className="bg-blue-500/10 text-blue-400">
                                                <Edit2 className="w-4 h-4" />
                                            </Button>
                                            <Button size="sm" variant="ghost" onClick={() => handleDelete(coupon.id)} className="bg-red-500/10 text-red-400">
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </motion.div>
                    </AnimatePresence>

                    {filteredCoupons.length === 0 && (
                         <div className="text-center py-10 text-gray-500">
                            No coupons found.
                        </div>
                    )}
                </div>
            </div>

            <CouponDrawer 
                isOpen={isDrawerOpen}
                onClose={() => setIsDrawerOpen(false)}
                coupon={editingCoupon}
                onSave={handleSave}
            />

            <ConfirmationModal
                isOpen={confirmModal.isOpen}
                onClose={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
                title={confirmModal.title}
                message={confirmModal.message}
                onConfirm={confirmModal.onConfirm}
                isLoading={confirmModal.loading}
            />
        </div>
    );
};

export default Coupons;
