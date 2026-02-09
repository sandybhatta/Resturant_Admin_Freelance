import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import { Bell, User, Lock, Moon, Sun, Save } from 'lucide-react';
import { toast } from 'react-hot-toast';

const Settings = () => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        full_name: '',
        email: '',
        notifications: {
            email: true,
            push: true,
            sms: false
        },
        theme: 'dark'
    });

    useEffect(() => {
        if (user) {
            setFormData(prev => ({
                ...prev,
                full_name: user.user_metadata?.full_name || '',
                email: user.email || ''
            }));
        }
    }, [user]);

    const handleSave = async () => {
        setLoading(true);
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        toast.success('Settings saved successfully');
        setLoading(false);
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8 pb-10">
            <div>
                <h1 className="text-3xl font-bold text-white mb-2">Settings</h1>
                <p className="text-gray-400">Manage your account preferences and application settings.</p>
            </div>

            {/* Profile Section */}
            <div className="bg-dark-card border border-white/5 rounded-2xl p-6 space-y-6">
                <div className="flex items-center gap-3 border-b border-white/5 pb-4">
                    <div className="p-2 bg-primary-500/10 rounded-lg text-primary-400">
                        <User size={24} />
                    </div>
                    <h2 className="text-xl font-semibold text-white">Profile Information</h2>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-400">Full Name</label>
                        <Input 
                            value={formData.full_name} 
                            onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                            className="bg-dark-bg border-white/10 text-white"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-400">Email Address</label>
                        <Input 
                            value={formData.email} 
                            disabled
                            className="bg-dark-bg/50 border-white/5 text-gray-500 cursor-not-allowed"
                        />
                    </div>
                </div>
            </div>

            {/* Notifications */}
            <div className="bg-dark-card border border-white/5 rounded-2xl p-6 space-y-6">
                <div className="flex items-center gap-3 border-b border-white/5 pb-4">
                    <div className="p-2 bg-purple-500/10 rounded-lg text-purple-400">
                        <Bell size={24} />
                    </div>
                    <h2 className="text-xl font-semibold text-white">Notifications</h2>
                </div>

                <div className="space-y-4">
                     {[
                        { id: 'email', label: 'Email Notifications', desc: 'Receive daily summaries and critical alerts via email.' },
                        { id: 'push', label: 'Push Notifications', desc: 'Get real-time updates for new orders and reservations.' },
                        { id: 'sms', label: 'SMS Alerts', desc: 'Receive text messages for urgent kitchen issues.' }
                     ].map((item) => (
                         <div key={item.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors">
                            <div>
                                <h3 className="text-white font-medium">{item.label}</h3>
                                <p className="text-sm text-gray-400">{item.desc}</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input 
                                    type="checkbox" 
                                    className="sr-only peer"
                                    checked={formData.notifications[item.id]}
                                    onChange={(e) => setFormData({
                                        ...formData, 
                                        notifications: {...formData.notifications, [item.id]: e.target.checked}
                                    })}
                                />
                                <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-500"></div>
                            </label>
                         </div>
                     ))}
                </div>
            </div>

            {/* Security Placeholder */}
             <div className="bg-dark-card border border-white/5 rounded-2xl p-6 space-y-6">
                <div className="flex items-center gap-3 border-b border-white/5 pb-4">
                    <div className="p-2 bg-red-500/10 rounded-lg text-red-400">
                        <Lock size={24} />
                    </div>
                    <h2 className="text-xl font-semibold text-white">Security</h2>
                </div>
                <div className="flex items-center justify-between">
                    <div>
                        <h3 className="text-white font-medium">Password</h3>
                        <p className="text-sm text-gray-400">Last changed 3 months ago</p>
                    </div>
                    <Button variant="outline" className="border-white/10 hover:bg-white/5">Change Password</Button>
                </div>
            </div>

            <div className="flex justify-end pt-4">
                <Button 
                    onClick={handleSave} 
                    disabled={loading}
                    className="bg-primary-600 hover:bg-primary-700 text-white min-w-[150px]"
                >
                    {loading ? 'Saving...' : (
                        <>
                            <Save size={18} className="mr-2" /> Save Changes
                        </>
                    )}
                </Button>
            </div>
        </div>
    );
};

export default Settings;
