import React, { useState } from 'react';
import { useCustomers } from '../hooks/useCustomers';
import CustomerStatsCards from '../components/features/customers/CustomerStatsCards';
import CustomerCharts from '../components/features/customers/CustomerCharts';
import CustomerTable from '../components/features/customers/CustomerTable';
import CustomerDrawer from '../components/features/customers/CustomerDrawer';

const Customers = () => {
    const { customers, loading } = useCustomers();
    const [search, setSearch] = useState('');
    const [selectedCustomer, setSelectedCustomer] = useState(null);

    // Client-side filtering
    const filteredCustomers = customers.filter(c => 
        (c.full_name && c.full_name.toLowerCase().includes(search.toLowerCase())) || 
        (c.email && c.email.toLowerCase().includes(search.toLowerCase())) ||
        (c.phone && c.phone.toLowerCase().includes(search.toLowerCase()))
    );

    return (
        <div className="space-y-6">
             <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-white">Customer Relationship</h1>
            </div>

            {/* 1. Analytics Cards */}
            <CustomerStatsCards customers={customers} />

            {/* 2. Charts Section */}
            <div className="mt-8">
                <CustomerCharts customers={customers} />
            </div>

            {/* 3. Master Table */}
            <div className="mt-8">
                <CustomerTable 
                    customers={filteredCustomers} 
                    loading={loading} 
                    onSearch={setSearch} 
                    onViewDetails={setSelectedCustomer}
                />
            </div>

            {/* 4. Detail Drawer */}
            <CustomerDrawer 
                customer={selectedCustomer} 
                onClose={() => setSelectedCustomer(null)} 
            />
        </div>
    );
};

export default Customers;
