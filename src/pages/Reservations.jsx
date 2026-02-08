import React, { useState } from 'react';
import DataTable from '../components/common/DataTable';
import StatusBadge from '../components/common/StatusBadge';
import { useReservations } from '../hooks/useReservations';
import { format } from 'date-fns';
import { Check, X, Trash2, CalendarDays, Clock, User, Mail, Phone, ChevronLeft, ChevronRight } from 'lucide-react';
import Button from '../components/common/Button';
import Input from '../components/common/Input';

const Reservations = () => {
    const { reservations, loading, updateStatus, deleteReservation } = useReservations();
    const [search, setSearch] = useState('');
    const [activeTab, setActiveTab] = useState('all');

    const filteredReservations = reservations.filter(res => {
        const matchesSearch = 
            res.full_name?.toLowerCase().includes(search.toLowerCase()) || 
            res.email?.toLowerCase().includes(search.toLowerCase()) ||
            res.phone?.toLowerCase().includes(search.toLowerCase());
        
        const matchesTab = activeTab === 'all' || res.status === activeTab;
        return matchesSearch && matchesTab;
    });

    const columns = [
        { key: 'guest', header: 'Guest Info', render: (row) => (
            <div className="space-y-1">
                <div className="flex items-center gap-2 text-white font-medium">
                    <User className="w-3 h-3 text-primary-400" />
                    {row.full_name}
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-500">
                    <Mail className="w-3 h-3" />
                    {row.email || '-'}
                </div>
                 <div className="flex items-center gap-2 text-xs text-gray-500">
                    <Phone className="w-3 h-3" />
                    {row.phone || '-'}
                </div>
            </div>
        )},
        { key: 'date', header: 'Date & Time', sortable: true, render: (row) => (
            <div className="space-y-1 text-sm bg-white/5 p-2 rounded-lg border border-white/5 inline-block">
                <div className="flex items-center gap-2 text-gray-300">
                    <CalendarDays className="w-3 h-3 text-primary-400" />
                    {format(new Date(row.reservation_date), 'EEE, MMM d, yyyy')}
                </div>
                <div className="flex items-center gap-2 text-white font-bold">
                    <Clock className="w-3 h-3 text-primary-400" />
                    {row.reservation_time}
                </div>
            </div>
        )},
        { key: 'guests_count', header: 'Guests', sortable: true, render: (row) => <span className="text-white font-mono">{row.guests_count} ppl</span> },
        { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> },
        { key: 'actions', header: 'Actions', render: (row) => (
            <div className="flex gap-2">
                {row.status === 'pending' && (
                    <>
                         <Button 
                            size="icon" 
                            className="w-8 h-8 rounded-full bg-green-500/10 text-green-400 hover:bg-green-500/20 border border-green-500/20"
                            onClick={() => updateStatus(row.id, 'confirmed')}
                            title="Confirm"
                        >
                            <Check className="w-4 h-4" />
                        </Button>
                         <Button 
                            size="icon" 
                            className="w-8 h-8 rounded-full bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20"
                            onClick={() => updateStatus(row.id, 'cancelled')}
                            title="Cancel"
                        >
                            <X className="w-4 h-4" />
                        </Button>
                    </>
                )}
                <Button 
                    size="icon" 
                    variant="ghost" 
                    className="w-8 h-8"
                    onClick={() => deleteReservation(row.id)}
                    title="Delete"
                >
                    <Trash2 className="w-4 h-4 text-gray-500 hover:text-red-400" />
                </Button>
            </div>
        )}
    ];

     const tabs = [
        { id: 'all', label: 'All' },
        { id: 'pending', label: 'Pending' },
        { id: 'confirmed', label: 'Confirmed' },
        { id: 'cancelled', label: 'Cancelled' },
    ];

    const handleTabChange = (direction) => {
        const currentIndex = tabs.findIndex(t => t.id === activeTab);
        let newIndex;

        if (direction === 'next') {
            newIndex = currentIndex < tabs.length - 1 ? currentIndex + 1 : 0;
        } else {
            newIndex = currentIndex > 0 ? currentIndex - 1 : tabs.length - 1;
        }

        setActiveTab(tabs[newIndex].id);
    };

    const currentTabObj = tabs.find(t => t.id === activeTab);

    return (
        <div className="space-y-6">
             <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                <div className="flex items-center gap-3 w-full lg:w-auto justify-between lg:justify-start">
                    <h1 className="text-2xl font-bold text-white">Reservations</h1>
                    <div className="flex items-center gap-2 px-2 py-1 bg-green-500/10 rounded-full border border-green-500/20">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                        </span>
                        <span className="text-xs font-medium text-green-400">Live</span>
                    </div>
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

            {/* Desktop Table View */}
            <div className="hidden md:block">
                <DataTable 
                    columns={columns}
                    data={filteredReservations}
                    isLoading={loading}
                    onSearch={setSearch}
                    searchPlaceholder="Search guest name, email..."
                    pagination={true}
                />
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden space-y-4">
                <Input 
                    placeholder="Search reservations..." 
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="mb-4"
                />

                {filteredReservations.map(res => (
                    <div key={res.id} className="bg-dark-card border border-white/5 rounded-xl p-4 flex flex-col gap-4">
                        <div className="flex justify-between items-start">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-primary-400 font-bold border border-white/10">
                                    <User className="w-5 h-5 text-gray-400" />
                                </div>
                                <div>
                                    <h4 className="font-bold text-white text-sm">{res.full_name}</h4>
                                    <div className="flex items-center gap-2 text-xs text-gray-500">
                                        <span className="flex items-center gap-1"><Phone className="w-3 h-3" /> {res.phone || '-'}</span>
                                    </div>
                                </div>
                            </div>
                            <StatusBadge status={res.status} />
                        </div>

                        <div className="grid grid-cols-2 gap-3 bg-white/5 p-3 rounded-lg">
                            <div className="flex flex-col gap-1">
                                <span className="text-[10px] text-gray-400 uppercase tracking-wider flex items-center gap-1">
                                    <CalendarDays className="w-3 h-3" /> Date
                                </span>
                                <span className="text-sm font-bold text-white">{format(new Date(res.reservation_date), 'MMM d, yyyy')}</span>
                            </div>
                            <div className="flex flex-col gap-1 items-end">
                                <span className="text-[10px] text-gray-400 uppercase tracking-wider flex items-center gap-1">
                                    <Clock className="w-3 h-3" /> Time
                                </span>
                                <span className="text-sm font-bold text-white">{res.reservation_time}</span>
                            </div>
                            <div className="col-span-2 pt-2 border-t border-white/5 flex justify-between items-center">
                                <span className="text-[10px] text-gray-400 uppercase tracking-wider">Guests</span>
                                <span className="text-sm font-bold text-white flex items-center gap-2">
                                    <User className="w-3 h-3 text-primary-400" /> {res.guests_count} People
                                </span>
                            </div>
                        </div>

                        <div className="flex gap-2">
                            {res.status === 'pending' && (
                                <>
                                     <Button 
                                        className="flex-1 bg-green-500/10 text-green-400 hover:bg-green-500/20 border border-green-500/20"
                                        onClick={() => updateStatus(res.id, 'confirmed')}
                                    >
                                        <Check className="w-4 h-4 mr-2" /> Confirm
                                    </Button>
                                     <Button 
                                        className="flex-1 bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20"
                                        onClick={() => updateStatus(res.id, 'cancelled')}
                                    >
                                        <X className="w-4 h-4 mr-2" /> Cancel
                                    </Button>
                                </>
                            )}
                            <Button 
                                variant="ghost" 
                                className="flex-1 md:flex-none border border-white/10 hover:bg-white/5 text-gray-400"
                                onClick={() => deleteReservation(res.id)}
                            >
                                <Trash2 className="w-4 h-4 mr-2" /> Delete
                            </Button>
                        </div>
                    </div>
                ))}
                {filteredReservations.length === 0 && (
                    <div className="text-center py-10 text-gray-500">
                        No reservations found matching "{search}"
                    </div>
                )}
            </div>
        </div>
    );
};

export default Reservations;
