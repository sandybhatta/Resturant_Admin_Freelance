import React, { useState } from 'react';
import DataTable from '../components/common/DataTable';
import Button from '../components/common/Button';
import { Plus, Edit2, Trash2, CalendarDays, MapPin, Users, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEvents } from '../hooks/useEvents';
import EventDrawer from '../components/features/events/EventDrawer';
import { motion, AnimatePresence } from 'framer-motion';
import ConfirmationModal from '../components/common/ConfirmationModal';
import EventBookingsDrawer from '../components/features/events/EventBookingsDrawer';
import StatusBadge from '../components/common/StatusBadge';
import { format } from 'date-fns';

const Events = () => {
    const { events, loading, createEvent, updateEvent, deleteEvent } = useEvents();
    const [isEventDrawerOpen, setIsEventDrawerOpen] = useState(false);
    const [isBookingsDrawerOpen, setIsBookingsDrawerOpen] = useState(false);
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [editingEvent, setEditingEvent] = useState(null);

    // Confirmation State
    const [confirmModal, setConfirmModal] = useState({
        isOpen: false,
        title: '',
        message: '',
        onConfirm: null,
        loading: false
    });

    // Mobile View State
    const mobileColumns = ['banner', 'date', 'status', 'actions'];
    const [mobileColIndex, setMobileColIndex] = useState(0);

    const handleCreate = () => {
        setEditingEvent(null);
        setIsEventDrawerOpen(true);
    };

    const handleEdit = (event) => {
        setEditingEvent(event);
        setIsEventDrawerOpen(true);
    };

    const handleViewBookings = (event) => {
        setSelectedEvent(event);
        setIsBookingsDrawerOpen(true);
    };

    const handleDelete = (id) => {
        setConfirmModal({
            isOpen: true,
            title: 'Delete Event',
            message: 'Are you sure you want to delete this event? This action cannot be undone.',
            onConfirm: async () => {
                setConfirmModal(prev => ({ ...prev, loading: true }));
                await deleteEvent(id);
                setConfirmModal(prev => ({ ...prev, isOpen: false, loading: false }));
            }
        });
    };

    const handleSave = async (data, file) => {
        if (editingEvent) {
            await updateEvent(editingEvent.id, data, file);
        } else {
            await createEvent(data, file);
        }
    };

    const columns = [
        { key: 'banner', header: 'Event', render: (row) => (
             <div className="flex items-center gap-3">
                 <div className="w-12 h-12 rounded-lg bg-white/10 overflow-hidden flex-shrink-0">
                     {row.banner_url && <img src={row.banner_url} alt="" className="w-full h-full object-cover" />}
                 </div>
                 <div>
                     <p className="font-medium text-white">{row.title}</p>
                     <p className="text-xs text-gray-400 truncate max-w-[150px]">{row.location}</p>
                 </div>
             </div>
        )},
        { key: 'date', header: 'Date', sortable: true, render: (row) => (
             <div className="text-sm text-gray-300">
                 <div className="flex items-center gap-1">
                     <CalendarDays className="w-3 h-3" />
                     {format(new Date(row.event_date), 'MMM d, yyyy')}
                 </div>
                 <div className="text-xs text-gray-500 pl-4">{row.event_time}</div>
             </div>
        )},
        { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.is_active ? 'active' : 'inactive'} /> },
        { key: 'actions', header: 'Actions', render: (row) => (
             <div className="flex gap-2">
                 <Button 
                    size="icon" 
                    variant="ghost" 
                    onClick={() => handleViewBookings(row)}
                    title="View Bookings"
                >
                     <Users className="w-4 h-4 text-primary-400" />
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

    // Mobile Column Navigation Helpers
    const nextColumn = () => setMobileColIndex(prev => (prev + 1) % mobileColumns.length);
    const prevColumn = () => setMobileColIndex(prev => (prev - 1 + mobileColumns.length) % mobileColumns.length);
    const currentMobileColumn = mobileColumns[mobileColIndex];

    return (
        <div className="space-y-6 h-[calc(100vh-100px)] flex flex-col">
             <div className="flex justify-between items-center flex-shrink-0">
                <h1 className="text-2xl font-bold text-white">Events Management</h1>
                <Button onClick={handleCreate}>
                    <Plus className="w-4 h-4 mr-2" />
                    <span className="hidden sm:inline">Create Event</span>
                    <span className="sm:hidden">Create</span>
                </Button>
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block flex-1 overflow-hidden bg-dark-card rounded-xl border border-white/5">
                <DataTable 
                    columns={columns}
                    data={events}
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
                            {events.map((event) => (
                                <div key={event.id} className="p-4 rounded-xl border border-white/5 bg-dark-card flex items-center min-h-[80px]">
                                    
                                    {currentMobileColumn === 'banner' && (
                                        <div className="w-full">
                                            <div className="w-full h-32 rounded-lg bg-white/10 overflow-hidden flex-shrink-0 mb-2 relative">
                                                {event.banner_url ? (
                                                    <img src={event.banner_url} alt="" className="w-full h-full object-cover" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-xs text-gray-500">No Img</div>
                                                )}
                                                <div className="absolute inset-0 bg-black/40 flex items-end p-2">
                                                    <p className="font-bold text-white truncate">{event.title}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-1 text-xs text-gray-400">
                                                <MapPin className="w-3 h-3" />
                                                {event.location}
                                            </div>
                                        </div>
                                    )}

                                    {currentMobileColumn === 'date' && (
                                        <div className="w-full flex justify-between items-center">
                                            <div className="text-sm text-gray-300">
                                                <div className="flex items-center gap-2">
                                                    <CalendarDays className="w-4 h-4 text-primary-400" />
                                                    {format(new Date(event.event_date), 'MMM d, yyyy')}
                                                </div>
                                                <div className="text-xs text-gray-500 pl-6 mt-1">{event.event_time}</div>
                                            </div>
                                        </div>
                                    )}

                                    {currentMobileColumn === 'status' && (
                                        <div className="w-full flex justify-between items-center">
                                            <span className="text-gray-400 text-sm">Status:</span>
                                            <StatusBadge status={event.is_active ? 'active' : 'inactive'} />
                                        </div>
                                    )}

                                    {currentMobileColumn === 'actions' && (
                                        <div className="w-full flex justify-end gap-3">
                                            <Button 
                                                size="sm" 
                                                variant="secondary" 
                                                onClick={() => handleViewBookings(event)}
                                            >
                                                Bookings
                                            </Button>
                                            <Button size="sm" variant="ghost" onClick={() => handleEdit(event)} className="bg-blue-500/10 text-blue-400">
                                                <Edit2 className="w-4 h-4" />
                                            </Button>
                                            <Button size="sm" variant="ghost" onClick={() => handleDelete(event.id)} className="bg-red-500/10 text-red-400">
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </motion.div>
                    </AnimatePresence>

                    {events.length === 0 && (
                         <div className="text-center py-10 text-gray-500">
                            No events found.
                        </div>
                    )}
                </div>
            </div>

            <EventDrawer 
                isOpen={isEventDrawerOpen}
                onClose={() => setIsEventDrawerOpen(false)}
                event={editingEvent}
                onSave={handleSave}
            />

             <EventBookingsDrawer 
                isOpen={isBookingsDrawerOpen}
                onClose={() => setIsBookingsDrawerOpen(false)}
                event={selectedEvent}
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

export default Events;
