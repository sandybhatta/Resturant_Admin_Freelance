import React, { useState, useEffect } from 'react';
import Drawer from '../../common/Drawer';
import { useEvents } from '../../../hooks/useEvents';
import DataTable from '../../common/DataTable';
import { Download } from 'lucide-react';
import Button from '../../common/Button';

const EventBookingsDrawer = ({ isOpen, onClose, event }) => {
    const { fetchBookings } = useEvents();
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen && event) {
            const load = async () => {
                setLoading(true);
                const data = await fetchBookings(event.id);
                setBookings(data);
                setLoading(false);
            };
            load();
        }
    }, [isOpen, event]);

    const handleExport = () => {
        // Simple CSV export
        const headers = ['Guest Name', 'Email', 'Phone', 'Guests Count', 'Status'];
        const csvContent = [
            headers.join(','),
            ...bookings.map(row => [
                row.profiles?.full_name || 'Guest',
                row.profiles?.email || '-',
                row.profiles?.phone || '-',
                row.guests_count,
                row.status
            ].join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `bookings_${event.title}.csv`;
        link.click();
    };

    const columns = [
        { key: 'name', header: 'Data', render: (row) => (
             <div className="flex flex-col">
                <span className="text-white font-medium">{row.profiles?.full_name || 'Guest'}</span>
                <span className="text-xs text-gray-500">{row.profiles?.email}</span>
            </div>
        )},
        { key: 'guests_count', header: 'Guests', render: (row) => <span className="font-mono text-white">{row.guests_count}</span> },
        { key: 'status', header: 'Status', render: (row) => <span className="text-xs uppercase bg-white/10 px-2 py-0.5 rounded text-gray-300">{row.status}</span> },
    ];

    if (!event) return null;

    return (
        <Drawer
            isOpen={isOpen}
            onClose={onClose}
            title={`Bookings: ${event.title}`}
            size="md"
        >
            <div className="space-y-4">
                <div className="flex justify-between items-center bg-white/5 p-4 rounded-xl border border-white/5">
                    <div>
                        <p className="text-gray-400 text-sm">Total Guests</p>
                        <p className="text-2xl font-bold text-white">
                            {bookings.reduce((acc, curr) => acc + (curr.guests_count || 0), 0)}
                        </p>
                    </div>
                    <Button size="sm" variant="outline" onClick={handleExport} disabled={bookings.length === 0}>
                        <Download className="w-4 h-4 mr-2" />
                        Export CSV
                    </Button>
                </div>

                <DataTable 
                    columns={columns}
                    data={bookings}
                    isLoading={loading}
                    pagination={false}
                />
            </div>
        </Drawer>
    );
};

export default EventBookingsDrawer;
