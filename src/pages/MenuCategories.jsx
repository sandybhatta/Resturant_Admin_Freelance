import React, { useState } from 'react';
import DataTable from '../components/common/DataTable';
import Button from '../components/common/Button';
import { Plus, Edit2, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import { useMenu } from '../hooks/useMenu';
import CategoryModal from '../components/features/menu/CategoryModal';
import { motion, AnimatePresence } from 'framer-motion';
import ConfirmationModal from '../components/common/ConfirmationModal';
import { format } from 'date-fns';

const MenuCategories = () => {
    const { categories, loading, createCategory, updateCategory, deleteCategory } = useMenu();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    
    // Confirmation State
    const [confirmModal, setConfirmModal] = useState({
        isOpen: false,
        title: '',
        message: '',
        onConfirm: null,
        loading: false
    });

    // Mobile View State
    const mobileColumns = ['name', 'created', 'actions'];
    const [mobileColIndex, setMobileColIndex] = useState(0);

    const handleEdit = (category) => {
        setEditingCategory(category);
        setIsModalOpen(true);
    };

    const handleDelete = (id) => {
        setConfirmModal({
            isOpen: true,
            title: 'Delete Category',
            message: 'Are you sure you want to delete this category? Items in this category might be affected.',
            onConfirm: async () => {
                setConfirmModal(prev => ({ ...prev, loading: true }));
                await deleteCategory(id);
                setConfirmModal(prev => ({ ...prev, isOpen: false, loading: false }));
            }
        });
    };

    const handleSave = async (name) => {
        if (editingCategory) {
            await updateCategory(editingCategory.id, name);
        } else {
            await createCategory(name);
        }
    };

    const columns = [
        { key: 'name', header: 'Name', sortable: true, render: (row) => <span className="font-medium text-white">{row.name}</span> },
        { key: 'created_at', header: 'Created', sortable: true, render: (row) => <span className="text-gray-500 text-xs">{format(new Date(row.created_at), 'MMM d, yyyy')}</span> },
        { key: 'actions', header: 'Actions', render: (row) => (
            <div className="flex gap-2">
                <Button size="icon" variant="ghost" onClick={() => handleEdit(row)}>
                    <Edit2 className="w-4 h-4 text-blue-400" />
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
                <h1 className="text-2xl font-bold text-white">Menu Categories</h1>
                <Button onClick={() => { setEditingCategory(null); setIsModalOpen(true); }}>
                    <Plus className="w-4 h-4 mr-2" />
                    <span className="hidden sm:inline">Add Category</span>
                    <span className="sm:hidden">Add</span>
                </Button>
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block flex-1 overflow-hidden bg-dark-card rounded-xl border border-white/5">
                <DataTable
                    columns={columns}
                    data={categories}
                    isLoading={loading}
                    pagination={true}
                />
            </div>

            {/* Mobile Column View */}
            <div className="md:hidden flex-1 flex flex-col min-h-0">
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
                            {categories.map((category) => (
                                <div key={category.id} className="p-4 rounded-xl border border-white/5 bg-dark-card flex items-center min-h-[80px]">
                                    
                                    {currentMobileColumn === 'name' && (
                                        <div className="w-full">
                                            <p className="font-medium text-white text-lg">{category.name}</p>
                                        </div>
                                    )}

                                    {currentMobileColumn === 'created' && (
                                        <div className="w-full flex justify-between items-center">
                                            <span className="text-gray-400 text-sm">Created:</span>
                                            <span className="text-sm text-gray-300">{format(new Date(category.created_at), 'MMM d, yyyy')}</span>
                                        </div>
                                    )}

                                    {currentMobileColumn === 'actions' && (
                                        <div className="w-full flex justify-end gap-3">
                                            <Button size="sm" variant="ghost" onClick={() => handleEdit(category)} className="bg-blue-500/10 text-blue-400">
                                                <Edit2 className="w-4 h-4" />
                                            </Button>
                                            <Button size="sm" variant="ghost" onClick={() => handleDelete(category.id)} className="bg-red-500/10 text-red-400">
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </motion.div>
                    </AnimatePresence>

                    {categories.length === 0 && (
                         <div className="text-center py-10 text-gray-500">
                            No categories found.
                        </div>
                    )}
                </div>
            </div>

            <CategoryModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                category={editingCategory}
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

export default MenuCategories;
