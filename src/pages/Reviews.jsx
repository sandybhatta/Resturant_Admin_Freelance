import React, { useState } from 'react';
import DataTable from '../components/common/DataTable';
import Button from '../components/common/Button';
import { useReviews } from '../hooks/useReviews';
import { Star, ThumbsUp, Trash2, Check, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import ConfirmationModal from '../components/common/ConfirmationModal';
import StatusBadge from '../components/common/StatusBadge';

const Reviews = () => {
    const { reviews, loading, toggleApproval, deleteReview } = useReviews();
    const [search, setSearch] = useState('');
    
    // Confirmation State
    const [confirmModal, setConfirmModal] = useState({
        isOpen: false,
        title: '',
        message: '',
        onConfirm: null,
        loading: false
    });

    // Mobile View State
    const mobileColumns = ['item', 'customer', 'rating', 'review', 'status', 'actions'];
    const [mobileColIndex, setMobileColIndex] = useState(0);

    const filteredReviews = reviews.filter(rev => 
        rev.menu_items?.name?.toLowerCase().includes(search.toLowerCase()) || 
        rev.profiles?.full_name?.toLowerCase().includes(search.toLowerCase()) ||
        rev.comment?.toLowerCase().includes(search.toLowerCase())
    );

    const handleDelete = (id) => {
        setConfirmModal({
            isOpen: true,
            title: 'Delete Review',
            message: 'Are you sure you want to delete this review? This action cannot be undone.',
            onConfirm: async () => {
                setConfirmModal(prev => ({ ...prev, loading: true }));
                await deleteReview(id);
                setConfirmModal(prev => ({ ...prev, isOpen: false, loading: false }));
            }
        });
    };

    const columns = [
        { key: 'item', header: 'Menu Item', render: (row) => (
             <div className="flex items-center gap-3">
                 <div className="w-10 h-10 rounded-lg bg-white/10 overflow-hidden flex-shrink-0">
                     {row.menu_items?.image_url && <img src={row.menu_items.image_url} alt="" className="w-full h-full object-cover" />}
                 </div>
                 <span className="font-medium text-white">{row.menu_items?.name || 'Unknown Item'}</span>
             </div>
        )},
        { key: 'customer', header: 'Customer', render: (row) => <span className="text-gray-300">{row.profiles?.full_name || 'Anonymous'}</span>},
        { key: 'rating', header: 'Rating', sortable: true, render: (row) => (
             <div className="flex items-center text-yellow-400">
                 <span className="font-bold mr-1">{row.rating}</span>
                 <Star className="w-3 h-3 fill-current" />
             </div>
        )},
        { key: 'comment', header: 'Comment', render: (row) => <p className="text-sm text-gray-400 truncate max-w-xs" title={row.comment}>{row.comment}</p> },
        { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.is_approved ? 'published' : 'pending'} /> },
        { key: 'date', header: 'Date', sortable: true, render: (row) => <span className="text-xs text-gray-500">{format(new Date(row.created_at), 'MMM d, yyyy')}</span> },
        { key: 'actions', header: 'Actions', render: (row) => (
             <div className="flex gap-2">
                 <Button 
                    size="icon" 
                    variant={row.is_approved ? "danger" : "default"} 
                    className={!row.is_approved && "bg-green-600 hover:bg-green-700 text-white"}
                    onClick={() => toggleApproval(row.id, row.is_approved)}
                    title={row.is_approved ? "Unapprove" : "Approve"}
                >
                     {row.is_approved ? <X className="w-4 h-4" /> : <Check className="w-4 h-4" />}
                 </Button>
                 <Button size="icon" variant="ghost" onClick={() => handleDelete(row.id)}>
                     <Trash2 className="w-4 h-4 text-red-400" />
                 </Button>
             </div>
        )}
    ];

    // Mobile Column Navigation Helpers
    const nextColumn = () => setMobileColIndex(prev => (prev + 1) % mobileColumns.length);
    const prevColumn = () => setMobileColIndex(prev => (prev - 1 + mobileColumns.length) % mobileColumns.length);
    const currentMobileColumn = mobileColumns[mobileColIndex];

    return (
        <div className="space-y-6 h-[calc(100vh-100px)] flex flex-col">
             <div className="flex justify-between items-center flex-shrink-0">
                <h1 className="text-2xl font-bold text-white">Reviews</h1>
                 <div className="flex gap-4 text-sm text-gray-400 hidden sm:flex">
                     <div className="flex items-center gap-1">
                         <span className="text-white font-bold">{reviews.length}</span> Total
                     </div>
                     <div className="flex items-center gap-1">
                         <span className="text-yellow-400 font-bold">{(reviews.reduce((acc, curr) => acc + (curr.rating || 0), 0) / (reviews.length || 1)).toFixed(1)}</span> Avg Rating
                     </div>
                 </div>
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block flex-1 overflow-hidden bg-dark-card rounded-xl border border-white/5">
                <DataTable 
                    columns={columns}
                    data={filteredReviews}
                    isLoading={loading}
                    onSearch={setSearch}
                    searchPlaceholder="Search reviews..."
                    pagination={true}
                    itemsPerPage={10}
                />
            </div>

            {/* Mobile Column View */}
            <div className="md:hidden flex-1 flex flex-col min-h-0">
                {/* Mobile Search */}
                <div className="mb-4">
                     <input 
                        type="text" 
                        placeholder="Search reviews..." 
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
                            {filteredReviews.map((review) => (
                                <div key={review.id} className="p-4 rounded-xl border border-white/5 bg-dark-card flex items-center min-h-[80px]">
                                    
                                    {currentMobileColumn === 'item' && (
                                        <div className="flex items-center gap-4 w-full">
                                            <div className="w-16 h-16 rounded-lg bg-white/10 overflow-hidden flex-shrink-0">
                                                {review.menu_items?.image_url ? (
                                                    <img src={review.menu_items.image_url} alt="" className="w-full h-full object-cover" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-xs text-gray-500">No Img</div>
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                 <p className="font-medium text-white truncate">{review.menu_items?.name || 'Unknown Item'}</p>
                                            </div>
                                        </div>
                                    )}

                                    {currentMobileColumn === 'customer' && (
                                        <div className="w-full">
                                            <p className="font-medium text-white">{review.profiles?.full_name || 'Anonymous'}</p>
                                            <p className="text-xs text-gray-500">Customer</p>
                                        </div>
                                    )}

                                    {currentMobileColumn === 'rating' && (
                                        <div className="w-full flex justify-between items-center">
                                            <span className="text-gray-400 text-sm">Given Rating:</span>
                                            <div className="flex items-center text-yellow-400">
                                                <span className="font-bold text-xl mr-1">{review.rating}</span>
                                                <Star className="w-5 h-5 fill-current" />
                                            </div>
                                        </div>
                                    )}

                                    {currentMobileColumn === 'review' && (
                                        <div className="w-full">
                                            <p className="text-sm text-gray-300 italic">"{review.comment}"</p>
                                        </div>
                                    )}

                                    {currentMobileColumn === 'status' && (
                                        <div className="w-full flex justify-between items-center">
                                            <span className="text-gray-400 text-sm">Created: {format(new Date(review.created_at), 'MMM d, yyyy')}</span>
                                            <StatusBadge status={review.is_approved ? 'published' : 'pending'} />
                                        </div>
                                    )}

                                    {currentMobileColumn === 'actions' && (
                                        <div className="w-full flex justify-end gap-3">
                                            <Button 
                                                size="sm" 
                                                variant={review.is_approved ? "danger" : "default"} 
                                                className={!review.is_approved && "bg-green-600 hover:bg-green-700 text-white"}
                                                onClick={() => toggleApproval(review.id, review.is_approved)}
                                            >
                                                {review.is_approved ? 'Unapprove' : 'Approve'}
                                            </Button>
                                            <Button size="sm" variant="ghost" onClick={() => handleDelete(review.id)} className="bg-red-500/10 text-red-400">
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </motion.div>
                    </AnimatePresence>

                    {filteredReviews.length === 0 && (
                         <div className="text-center py-10 text-gray-500">
                            No reviews found.
                        </div>
                    )}
                </div>
            </div>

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

export default Reviews;
