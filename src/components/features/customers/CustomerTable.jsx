import React from 'react';
import DataTable from '../../common/DataTable';
import { User, Mail, Phone, Calendar, Download, Eye } from 'lucide-react';
import { format } from 'date-fns';
import Button from '../../common/Button';
import StatusBadge from '../../common/StatusBadge';

const CustomerTable = ({ customers, loading, onSearch, onViewDetails }) => {
    
    // Export CSV Function
    const handleExport = () => {
        const headers = ["ID", "Name", "Email", "Phone", "Total Orders", "Total Spend", "AOV", "Join Date", "Last Activity"];
        const csvContent = [
            headers.join(','),
            ...customers.map(c => [
                c.id,
                `"${c.full_name || ''}"`,
                c.email || '',
                c.phone || '',
                c.total_orders,
                c.total_spend,
                (c.total_spend / (c.total_orders || 1)).toFixed(2),
                c.joined_at,
                c.last_activity_date
            ].join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `customers_export_${format(new Date(), 'yyyy-MM-dd')}.csv`;
        link.click();
    };

    const columns = [
        { key: 'customer', header: 'Customer Profile', sortable: true, render: (row) => (
             <div className="flex items-center gap-3">
                 <div className="w-10 h-10 min-w-[40px] rounded-xl bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center text-white font-bold border border-white/10 shadow-lg relative">
                     {row.full_name ? row.full_name.charAt(0).toUpperCase() : <User className="w-5 h-5 text-gray-400" />}
                     {row.total_spend > 1000 && <div className="absolute -top-1 -right-1 w-3 h-3 bg-yellow-500 rounded-full border-2 border-dark-card" />}
                 </div>
                 <div className="overflow-hidden">
                     <p className="font-bold text-white text-sm truncate">{row.full_name || 'Anonymous'}</p>
                     <p className="text-xs text-gray-400 truncate">{row.email || row.phone || 'No contact info'}</p>
                 </div>
             </div>
        )},
        { key: 'stats', header: 'Analytics', sortable: true, render: (row) => (
             <div className="flex flex-col gap-1">
                 <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-400 w-12">Orders:</span>
                    <span className="text-sm text-white font-medium">{row.total_orders}</span>
                 </div>
                 <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-400 w-12">Spent:</span>
                    <span className="text-sm text-primary-400 font-bold">${row.total_spend?.toLocaleString()}</span>
                 </div>
             </div>
        )},
        { key: 'aov', header: 'Avg Order', sortable: true, render: (row) => {
            const aov = row.total_orders > 0 ? (row.total_spend / row.total_orders) : 0;
            return (
                <div className="font-medium text-white">
                    ${aov.toFixed(2)}
                </div>
            );
        }},
        { key: 'status', header: 'Status', render: (row) => {
            let status = 'New';
            let color = 'bg-blue-500/10 text-blue-400 border-blue-500/20';
            
            if (row.total_spend > 5000) {
                status = 'VIP';
                color = 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20 shadow-amber-900/20';
            } else if (row.total_orders >= 2) {
                status = 'Returning';
                color = 'bg-purple-500/10 text-purple-400 border-purple-500/20';
            } else if (!row.last_activity_date || (new Date() - new Date(row.last_activity_date)) > (60 * 24 * 60 * 60 * 1000)) {
                status = 'Lost';
                color = 'bg-red-500/10 text-red-400 border-red-500/20';
            }

            return (
                <div className="flex flex-col items-start gap-1">
                     <span className={`px-2 py-0.5 rounded-md text-[10px] uppercase font-bold tracking-wider border ${color} shadow-sm`}>
                        {status}
                    </span>
                    <span className="text-[10px] text-gray-500">
                        Last: {row.last_activity_date ? format(new Date(row.last_activity_date), 'MMM d') : 'Never'}
                    </span>
                </div>
            );
        }},
        { key: 'last_active', header: 'Last Active', sortable: true, className: "hidden md:table-cell", render: (row) => (
             <div className="text-sm text-gray-400">
                 {row.last_activity_date ? format(new Date(row.last_activity_date), 'PP p') : '-'}
             </div>
        )},
        { key: 'actions', header: '', render: (row) => (
            <Button 
                variant="ghost" 
                size="icon"
                onClick={() => onViewDetails(row)}
                className="hover:bg-white/10 text-gray-400 hover:text-white"
            >
                <Eye className="w-4 h-4" />
            </Button>
        )}
    ];

    // Mobile Card View Component
    const MobileCustomerCard = ({ customer }) => (
        <div className="bg-white/5 border border-white/5 rounded-xl p-4 mb-3" onClick={() => onViewDetails(customer)}>
            <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 min-w-[40px] rounded-full bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center text-white font-bold border border-white/10">
                        {customer.full_name ? customer.full_name.charAt(0).toUpperCase() : <User className="w-5 h-5 text-gray-400" />}
                    </div>
                    <div>
                        <h4 className="font-bold text-white text-sm">{customer.full_name || 'Anonymous'}</h4>
                        <p className="text-xs text-gray-400">{customer.email || 'No email'}</p>
                    </div>
                </div>
                {/* Status Badge */}
                {(() => {
                    let status = 'New';
                    let color = 'bg-blue-500/10 text-blue-400 border-blue-500/20';
                    if (customer.total_spend > 5000) { status = 'VIP'; color = 'bg-amber-500/10 text-amber-400 border-amber-500/20'; }
                    else if (customer.total_orders >= 2) { status = 'Returning'; color = 'bg-purple-500/10 text-purple-400 border-purple-500/20'; }
                    else if (!customer.last_activity_date || (new Date() - new Date(customer.last_activity_date)) > (60 * 24 * 60 * 60 * 1000)) { status = 'Lost'; color = 'bg-red-500/10 text-red-400 border-red-500/20'; }
                    return <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${color}`}>{status}</span>;
                })()}
            </div>
            
            <div className="grid grid-cols-2 gap-2 mb-3">
                <div className="bg-dark-bg/50 p-2 rounded-lg text-center">
                    <p className="text-[10px] text-gray-500 uppercase">Orders</p>
                    <p className="font-bold text-white">{customer.total_orders}</p>
                </div>
                <div className="bg-dark-bg/50 p-2 rounded-lg text-center">
                    <p className="text-[10px] text-gray-500 uppercase">Spend</p>
                    <p className="font-bold text-primary-400">${customer.total_spend?.toLocaleString()}</p>
                </div>
            </div>

            <div className="flex justify-between items-center text-xs text-gray-500 border-t border-white/5 pt-3">
                <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> Last: {customer.last_activity_date ? format(new Date(customer.last_activity_date), 'MMM d') : 'Never'}
                </span>
                <span className="text-primary-400 font-medium flex items-center gap-1">
                    View Profile <Eye className="w-3 h-3" />
                </span>
            </div>
        </div>
    );

    return (
        <div className="bg-dark-card rounded-xl border border-white/5 p-4 md:p-6 overflow-hidden">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                <div>
                    <h2 className="text-xl font-bold text-white">All Customers</h2>
                    <p className="text-sm text-gray-500">Manage and view your customer base</p>
                </div>
                <Button variant="secondary" onClick={handleExport} size="sm" className="w-full md:w-auto">
                    <Download className="w-4 h-4 mr-2" /> Export CSV
                </Button>
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block">
                <DataTable 
                    columns={columns}
                    data={customers}
                    isLoading={loading}
                    onSearch={onSearch}
                    searchPlaceholder="Search customers..."
                    pagination={true}
                    itemsPerPage={10}
                />
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden">
                {/* Search Input for Mobile */}
                <div className="mb-4">
                     <input 
                        type="text" 
                        placeholder="Search customers..." 
                        className="w-full pl-4 pr-4 py-3 bg-dark-bg border border-white/10 rounded-xl text-white placeholder-gray-500 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500/50"
                        onChange={(e) => onSearch(e.target.value)}
                    />
                </div>

                {loading ? (
                    <div className="text-center py-10 text-gray-500">Loading...</div>
                ) : (
                    <div className="space-y-4">
                        {customers.map(customer => (
                            <MobileCustomerCard key={customer.id} customer={customer} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default CustomerTable;
