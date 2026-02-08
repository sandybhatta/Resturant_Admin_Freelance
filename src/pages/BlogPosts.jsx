import React, { useState } from 'react';
import DataTable from '../components/common/DataTable';
import Button from '../components/common/Button';
import { Plus, Edit2, Trash2, Globe, EyeOff, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useBlog } from '../hooks/useBlog';
import BlogDrawer from '../components/features/blog/BlogDrawer';
import StatusBadge from '../components/common/StatusBadge';
import { format } from 'date-fns';
import ConfirmationModal from '../components/common/ConfirmationModal';

const BlogPosts = () => {
    const { posts, loading, createPost, updatePost, deletePost, togglePublish } = useBlog();
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [editingPost, setEditingPost] = useState(null);
    const [search, setSearch] = useState('');
    
    // Confirmation State
    const [confirmModal, setConfirmModal] = useState({
        isOpen: false,
        title: '',
        message: '',
        onConfirm: null,
        loading: false
    });

    const filteredPosts = posts.filter(post => 
        post.title.toLowerCase().includes(search.toLowerCase()) || 
        post.category?.toLowerCase().includes(search.toLowerCase())
    );

    const handleCreate = () => {
        setEditingPost(null);
        setIsDrawerOpen(true);
    };

    const handleEdit = (post) => {
        setEditingPost(post);
        setIsDrawerOpen(true);
    };

    const handleDelete = (id) => {
        setConfirmModal({
            isOpen: true,
            title: 'Delete Post',
            message: 'Are you sure you want to delete this blog post? This action cannot be undone.',
            onConfirm: async () => {
                setConfirmModal(prev => ({ ...prev, loading: true }));
                await deletePost(id);
                setConfirmModal(prev => ({ ...prev, isOpen: false, loading: false }));
            }
        });
    };

    const handleSave = async (data, file) => {
        if (editingPost) {
            await updatePost(editingPost.id, data, file);
        } else {
            await createPost(data, file);
        }
    };

    const columns = [
        { key: 'image', header: 'Image', render: (row) => (
             <div className="w-12 h-12 rounded-lg bg-white/10 overflow-hidden flex-shrink-0">
                 {row.featured_image_url && <img src={row.featured_image_url} alt="" className="w-full h-full object-cover" />}
             </div>
        )},
        { key: 'title', header: 'Title', sortable: true, render: (row) => (
             <div>
                 <p className="font-medium text-white line-clamp-1">{row.title}</p>
                 <p className="text-xs text-gray-500">/{row.slug}</p>
             </div>
        )},
        { key: 'category', header: 'Category', sortable: true, render: (row) => <span className="text-gray-400">{row.category}</span> },
        { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.is_published ? 'published' : 'draft'} /> },
        { key: 'date', header: 'Created', sortable: true, render: (row) => <span className="text-xs text-gray-500">{format(new Date(row.created_at), 'MMM d, yyyy')}</span> },
        { key: 'actions', header: 'Actions', render: (row) => (
             <div className="flex gap-2">
                 <Button 
                    size="icon" 
                    variant="ghost" 
                    onClick={() => togglePublish(row.id, row.is_published)}
                    title={row.is_published ? "Unpublish" : "Publish"}
                >
                     {row.is_published ? <EyeOff className="w-4 h-4 text-gray-400" /> : <Globe className="w-4 h-4 text-green-400" />}
                 </Button>
                 <Button size="icon" variant="ghost" onClick={() => handleEdit(row)}>
                     <Edit2 className="w-4 h-4 text-blue-400" />
                 </Button>
                 <Button size="icon" variant="ghost" onClick={() => handleDelete(row.id)}>
                     <Trash2 className="w-4 h-4 text-red-400" />
                 </Button>
             </div>
        )}
    ];

    // Mobile View State
    const mobileColumns = ['image', 'title', 'category', 'status', 'actions'];
    const [mobileColIndex, setMobileColIndex] = useState(0);

    const nextColumn = () => setMobileColIndex(prev => (prev + 1) % mobileColumns.length);
    const prevColumn = () => setMobileColIndex(prev => (prev - 1 + mobileColumns.length) % mobileColumns.length);
    const currentMobileColumn = mobileColumns[mobileColIndex];

    return (
        <div className="space-y-6 h-[calc(100vh-100px)] flex flex-col">
             <div className="flex justify-between items-center flex-shrink-0">
                <h1 className="text-2xl font-bold text-white">Blog Posts</h1>
                <Button onClick={handleCreate}>
                    <Plus className="w-4 h-4 mr-2" />
                    <span className="hidden sm:inline">Create Post</span>
                    <span className="sm:hidden">Create</span>
                </Button>
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block flex-1 overflow-hidden bg-dark-card rounded-xl border border-white/5">
                <DataTable 
                    columns={columns}
                    data={filteredPosts}
                    isLoading={loading}
                    onSearch={setSearch}
                    searchPlaceholder="Search title or category..."
                    pagination={true}
                    itemsPerPage={8}
                />
            </div>

            {/* Mobile Column View */}
            <div className="md:hidden flex-1 flex flex-col min-h-0">
                {/* Mobile Search */}
                <div className="mb-4">
                     <input 
                        type="text" 
                        placeholder="Search posts..." 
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
                            {filteredPosts.map((post) => (
                                <div key={post.id} className="p-4 rounded-xl border border-white/5 bg-dark-card flex items-center min-h-[80px]">
                                    
                                    {currentMobileColumn === 'image' && (
                                        <div className="w-full h-48 rounded-lg overflow-hidden relative group">
                                            {post.featured_image_url ? (
                                                <img src={post.featured_image_url} alt="" className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full bg-white/5 flex items-center justify-center text-gray-500">No Image</div>
                                            )}
                                            <div className="absolute inset-0 bg-black/50 flex items-end p-4">
                                                <p className="text-white font-bold truncate">{post.title}</p>
                                            </div>
                                        </div>
                                    )}

                                    {currentMobileColumn === 'title' && (
                                        <div className="w-full">
                                            <p className="font-bold text-white text-lg mb-1">{post.title}</p>
                                            <p className="text-xs text-primary-400 font-mono">/{post.slug}</p>
                                        </div>
                                    )}

                                    {currentMobileColumn === 'category' && (
                                        <div className="w-full flex justify-between items-center">
                                            <span className="text-gray-400 text-sm">Category:</span>
                                            <span className="px-3 py-1 rounded-full bg-white/10 text-white font-medium">{post.category}</span>
                                        </div>
                                    )}

                                    {currentMobileColumn === 'status' && (
                                        <div className="w-full flex justify-between items-center">
                                            <span className="text-gray-400 text-sm">Created: {format(new Date(post.created_at), 'MMM d, yyyy')}</span>
                                            <StatusBadge status={post.is_published ? 'published' : 'draft'} />
                                        </div>
                                    )}

                                    {currentMobileColumn === 'actions' && (
                                        <div className="w-full flex justify-end gap-3">
                                            <Button 
                                                size="sm" 
                                                variant="secondary"
                                                onClick={() => togglePublish(post.id, post.is_published)}
                                            >
                                                {post.is_published ? 'Unpublish' : 'Publish'}
                                            </Button>
                                            <Button size="sm" variant="ghost" onClick={() => handleEdit(post)} className="bg-blue-500/10 text-blue-400">
                                                <Edit2 className="w-4 h-4" />
                                            </Button>
                                            <Button size="sm" variant="ghost" onClick={() => handleDelete(post.id)} className="bg-red-500/10 text-red-400">
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </motion.div>
                    </AnimatePresence>

                    {filteredPosts.length === 0 && (
                         <div className="text-center py-10 text-gray-500">
                            No posts found.
                        </div>
                    )}
                </div>
            </div>

            <BlogDrawer 
                isOpen={isDrawerOpen}
                onClose={() => setIsDrawerOpen(false)}
                post={editingPost}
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

export default BlogPosts;
