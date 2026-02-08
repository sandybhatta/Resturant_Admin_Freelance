import React, { useState } from 'react';
import DataTable from '../components/common/DataTable';
import Button from '../components/common/Button';
import { useMessages } from '../hooks/useMessages';
import { Trash2, Mail, MailOpen, ChevronLeft, ChevronRight, User, Calendar, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import ConfirmationModal from '../components/common/ConfirmationModal';

const ContactMessages = () => {
    const { messages, loading, markAsRead, deleteMessage } = useMessages();
    const [search, setSearch] = useState('');
    const [activeTab, setActiveTab] = useState('all');
    
    // Confirmation State
    const [confirmModal, setConfirmModal] = useState({
        isOpen: false,
        title: '',
        message: '',
        onConfirm: null,
        loading: false
    });
    
    // Mobile View State
    const mobileColumns = ['sender', 'message', 'date', 'actions'];
    const [mobileColIndex, setMobileColIndex] = useState(0);

    const filteredMessages = messages.filter(msg => {
        const matchesSearch = 
            msg.name.toLowerCase().includes(search.toLowerCase()) || 
            msg.email.toLowerCase().includes(search.toLowerCase()) || 
            msg.message.toLowerCase().includes(search.toLowerCase());
        
        const matchesTab = activeTab === 'all' || 
            (activeTab === 'unread' && !msg.is_read) || 
            (activeTab === 'read' && msg.is_read);
            
        return matchesSearch && matchesTab;
    });

    const handleDelete = (id) => {
        setConfirmModal({
            isOpen: true,
            title: 'Delete Message',
            message: 'Are you sure you want to delete this message? This action cannot be undone.',
            onConfirm: async () => {
                setConfirmModal(prev => ({ ...prev, loading: true }));
                await deleteMessage(id);
                setConfirmModal(prev => ({ ...prev, isOpen: false, loading: false }));
            }
        });
    };

    const columns = [
        { key: 'status', header: '', width: '50px', render: (row) => (
             <div>
                 {row.is_read ? <MailOpen className="w-5 h-5 text-gray-500" /> : <Mail className="w-5 h-5 text-primary-400" />}
             </div>
        )},
        { key: 'sender', header: 'Sender', render: (row) => (
             <div className="flex flex-col">
                 <span className={`font-medium ${!row.is_read ? 'text-white' : 'text-gray-400'}`}>{row.name}</span>
                 <span className="text-xs text-gray-500">{row.email}</span>
             </div>
        )},
        { key: 'message', header: 'Message', render: (row) => (
             <div 
                className="max-w-md cursor-pointer group"
                onClick={() => markAsRead(row.id, row.is_read)}
            >
                 <p className={`text-sm truncate ${!row.is_read ? 'text-white font-medium' : 'text-gray-400'}`}>{row.message}</p>
                 {!row.is_read && <span className="text-xs text-primary-400 group-hover:underline">Mark as read</span>}
             </div>
        )},
        { key: 'date', header: 'Date', sortable: true, render: (row) => <span className="text-xs text-gray-500">{format(new Date(row.created_at), 'MMM d, p')}</span> },
        { key: 'actions', header: 'Actions', render: (row) => (
             <Button size="icon" variant="ghost" onClick={() => handleDelete(row.id)}>
                 <Trash2 className="w-4 h-4 text-red-400" />
             </Button>
        )}
    ];

    const tabs = [
        { id: 'all', label: 'All' },
        { id: 'unread', label: 'Unread' },
        { id: 'read', label: 'Read' },
    ];

    // Mobile Column Navigation Helpers
    const nextColumn = () => setMobileColIndex(prev => (prev + 1) % mobileColumns.length);
    const prevColumn = () => setMobileColIndex(prev => (prev - 1 + mobileColumns.length) % mobileColumns.length);
    const currentMobileColumn = mobileColumns[mobileColIndex];

    return (
        <div className="space-y-6 h-[calc(100vh-100px)] flex flex-col">
             <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 flex-shrink-0">
                <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                    Inbox <span className="text-sm px-2 py-0.5 rounded-full bg-white/10 text-gray-400 font-normal">{filteredMessages.length}</span>
                </h1>
                  <div className="flex p-1 bg-white/5 rounded-xl border border-white/5 w-full sm:w-auto">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                                activeTab === tab.id 
                                    ? 'bg-primary-500 text-black shadow-lg shadow-primary-500/20' 
                                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block flex-1 overflow-hidden bg-dark-card rounded-xl border border-white/5">
                <DataTable 
                    columns={columns}
                    data={filteredMessages}
                    isLoading={loading}
                    onSearch={setSearch}
                    searchPlaceholder="Search messages..."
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
                        placeholder="Search messages..." 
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
                    <span className="font-bold text-white uppercase tracking-wider text-sm flex items-center gap-2">
                        {currentMobileColumn === 'sender' && <User className="w-4 h-4 text-primary-400" />}
                        {currentMobileColumn === 'message' && <Mail className="w-4 h-4 text-primary-400" />}
                        {currentMobileColumn === 'date' && <Calendar className="w-4 h-4 text-primary-400" />}
                        {currentMobileColumn === 'actions' && <Trash2 className="w-4 h-4 text-primary-400" />}
                        {currentMobileColumn} List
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
                            {filteredMessages.map((msg, index) => (
                                <div key={msg.id} className={`p-4 rounded-xl border border-white/5 flex items-center min-h-[80px]
                                    ${!msg.is_read ? 'bg-primary-500/5 border-primary-500/20' : 'bg-dark-card'}`}
                                >
                                    {currentMobileColumn === 'sender' && (
                                        <div className="flex items-center gap-3 w-full">
                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white
                                                ${!msg.is_read ? 'bg-primary-500' : 'bg-white/10'}`}>
                                                {msg.name.charAt(0).toUpperCase()}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h4 className={`text-sm truncate ${!msg.is_read ? 'font-bold text-white' : 'font-medium text-gray-300'}`}>
                                                    {msg.name}
                                                </h4>
                                                <p className="text-xs text-gray-500 truncate">{msg.email}</p>
                                            </div>
                                            {!msg.is_read && <div className="w-2 h-2 rounded-full bg-primary-500"></div>}
                                        </div>
                                    )}

                                    {currentMobileColumn === 'message' && (
                                        <div className="w-full" onClick={() => markAsRead(msg.id, msg.is_read)}>
                                            <div className="flex justify-between items-start mb-1">
                                                <span className="text-[10px] text-gray-500 uppercase">{msg.name} says:</span>
                                            </div>
                                            <p className={`text-sm line-clamp-2 ${!msg.is_read ? 'text-white' : 'text-gray-400'}`}>
                                                {msg.message}
                                            </p>
                                        </div>
                                    )}

                                    {currentMobileColumn === 'date' && (
                                        <div className="w-full flex items-center justify-between">
                                             <div className="flex items-center gap-3">
                                                 <div className="p-2 rounded-lg bg-white/5 text-gray-400">
                                                     <Clock className="w-4 h-4" />
                                                 </div>
                                                 <div>
                                                     <p className="text-sm font-medium text-white">{format(new Date(msg.created_at), 'MMM d, yyyy')}</p>
                                                     <p className="text-xs text-gray-500">{format(new Date(msg.created_at), 'h:mm a')}</p>
                                                 </div>
                                             </div>
                                        </div>
                                    )}

                                    {currentMobileColumn === 'actions' && (
                                        <div className="w-full flex justify-end gap-3">
                                            {!msg.is_read && (
                                                <Button size="sm" variant="secondary" onClick={() => markAsRead(msg.id, msg.is_read)}>
                                                    Mark Read
                                                </Button>
                                            )}
                                            <Button size="sm" variant="destructive" onClick={() => handleDelete(msg.id)}>
                                                Delete
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </motion.div>
                    </AnimatePresence>
                    
                    {filteredMessages.length === 0 && (
                        <div className="text-center py-10 text-gray-500">
                            No messages found.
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

export default ContactMessages;
