import React, { useState } from 'react';
import DataTable from '../components/common/DataTable';
import Button from '../components/common/Button';
import { Plus, Edit2, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import { useMenu } from '../hooks/useMenu';
import MenuItemDrawer from '../components/features/menu/MenuItemDrawer';
import { motion, AnimatePresence } from 'framer-motion';
import ConfirmationModal from '../components/common/ConfirmationModal';
import StatusBadge from '../components/common/StatusBadge';

const MenuItems = () => {
    const { items, categories, loading, createItem, updateItem, deleteItem } = useMenu();
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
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
    const mobileColumns = ['image', 'name', 'price', 'category', 'status', 'actions'];
    const [mobileColIndex, setMobileColIndex] = useState(0);

    const handleEdit = (item) => {
        setEditingItem(item);
        setIsDrawerOpen(true);
    };

    const handleDelete = (id) => {
        setConfirmModal({
            isOpen: true,
            title: 'Delete Item',
            message: 'Are you sure you want to delete this menu item?',
            onConfirm: async () => {
                setConfirmModal(prev => ({ ...prev, loading: true }));
                await deleteItem(id);
                setConfirmModal(prev => ({ ...prev, isOpen: false, loading: false }));
            }
        });
    };

    const handleSave = async (itemData, imageFile) => {
        if (editingItem) {
            await updateItem(editingItem.id, itemData, imageFile);
        } else {
            await createItem(itemData, imageFile);
        }
    };

    const filteredItems = items.filter(item => 
        item.name.toLowerCase().includes(search.toLowerCase()) || 
        item.category?.name?.toLowerCase().includes(search.toLowerCase())
    );

    const columns = [
        { key: 'image', header: 'Image', render: (row) => (
             <div className="w-10 h-10 rounded-lg bg-white/10 overflow-hidden">
                 {row.image_url && <img src={row.image_url} alt={row.name} className="w-full h-full object-cover" />}
             </div>
        )},
        { key: 'name', header: 'Name', sortable: true, render: (row) => <span className="font-medium text-white">{row.name}</span> },
        { key: 'category', header: 'Category', sortable: true, render: (row) => <span className="text-gray-400">{row.category?.name}</span> },
        { key: 'price', header: 'Price', sortable: true, render: (row) => <span className="text-primary-400 font-bold">${row.price}</span> },
        { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.is_available ? 'active' : 'inactive'} /> },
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
                <h1 className="text-2xl font-bold text-white">Menu Items</h1>
                <Button onClick={() => { setEditingItem(null); setIsDrawerOpen(true); }}>
                    <Plus className="w-4 h-4 mr-2" />
                    <span className="hidden sm:inline">Add Item</span>
                    <span className="sm:hidden">Add</span>
                </Button>
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block flex-1 overflow-hidden bg-dark-card rounded-xl border border-white/5">
                <DataTable
                    columns={columns}
                    data={filteredItems}
                    isLoading={loading}
                    onSearch={setSearch}
                    searchPlaceholder="Search items or category..."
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
                        placeholder="Search items..." 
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
                            {filteredItems.map((item) => (
                                <div key={item.id} className="p-4 rounded-xl border border-white/5 bg-dark-card flex items-center min-h-[80px]">
                                    
                                    {currentMobileColumn === 'image' && (
                                        <div className="w-full flex items-center gap-4">
                                            <div className="w-16 h-16 rounded-lg bg-white/10 overflow-hidden flex-shrink-0">
                                                {item.image_url ? (
                                                    <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-xs text-gray-500">No Img</div>
                                                )}
                                            </div>
                                            <div>
                                                 <p className="font-bold text-white text-lg">{item.name}</p>
                                            </div>
                                        </div>
                                    )}

                                    {currentMobileColumn === 'name' && (
                                        <div className="w-full">
                                            <p className="font-bold text-white text-lg">{item.name}</p>
                                            <p className="text-sm text-gray-400">{item.description || 'No description'}</p>
                                        </div>
                                    )}

                                    {currentMobileColumn === 'price' && (
                                        <div className="w-full flex justify-between items-center">
                                            <span className="text-gray-400 text-sm">Price:</span>
                                            <span className="text-xl font-bold text-primary-400">${item.price}</span>
                                        </div>
                                    )}

                                    {currentMobileColumn === 'category' && (
                                        <div className="w-full flex justify-between items-center">
                                            <span className="text-gray-400 text-sm">Category:</span>
                                            <span className="px-3 py-1 rounded-full bg-white/10 text-white font-medium">{item.category?.name}</span>
                                        </div>
                                    )}

                                    {currentMobileColumn === 'status' && (
                                        <div className="w-full flex justify-between items-center">
                                            <span className="text-gray-400 text-sm">Availability:</span>
                                            <StatusBadge status={item.is_available ? 'active' : 'inactive'} />
                                        </div>
                                    )}

                                    {currentMobileColumn === 'actions' && (
                                        <div className="w-full flex justify-end gap-3">
                                            <Button size="sm" variant="ghost" onClick={() => handleEdit(item)} className="bg-blue-500/10 text-blue-400">
                                                <Edit2 className="w-4 h-4" />
                                            </Button>
                                            <Button size="sm" variant="ghost" onClick={() => handleDelete(item.id)} className="bg-red-500/10 text-red-400">
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </motion.div>
                    </AnimatePresence>

                    {filteredItems.length === 0 && (
                         <div className="text-center py-10 text-gray-500">
                            No menu items found.
                        </div>
                    )}
                </div>
            </div>

            <MenuItemDrawer
                isOpen={isDrawerOpen}
                onClose={() => setIsDrawerOpen(false)}
                item={editingItem}
                onSave={handleSave}
                categories={categories}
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

export default MenuItems;
