import React, { useState, useEffect } from 'react';
import Drawer from '../../common/Drawer';
import Input from '../../common/Input';
import Button from '../../common/Button';
import { Upload, Calendar, Clock, MapPin } from 'lucide-react';
import { format } from 'date-fns';

const EventDrawer = ({ isOpen, onClose, event, onSave }) => {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        event_date: '',
        event_time: '',
        location: '',
        banner_url: '',
        is_active: true
    });
    const [bannerFile, setBannerFile] = useState(null);
    const [bannerPreview, setBannerPreview] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (event) {
            setFormData({
                title: event.title || '',
                description: event.description || '',
                event_date: event.event_date || '',
                event_time: event.event_time || '',
                location: event.location || '',
                banner_url: event.banner_url || '',
                is_active: event.is_active
            });
            setBannerPreview(event.banner_url || '');
        } else {
            setFormData({
                title: '',
                description: '',
                event_date: '',
                event_time: '',
                location: '',
                banner_url: '',
                is_active: true
            });
            setBannerPreview('');
        }
        setBannerFile(null);
    }, [event, isOpen]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setBannerFile(file);
            setBannerPreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        await onSave(formData, bannerFile);
        setLoading(false);
        onClose();
    };

    return (
        <Drawer
            isOpen={isOpen}
            onClose={onClose}
            title={event ? 'Edit Event' : 'Create New Event'}
            size="md"
        >
            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Banner Upload */}
                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">Event Banner</label>
                    <div className="w-full h-40 rounded-xl bg-white/5 border border-white/10 flex flex-col items-center justify-center overflow-hidden relative group">
                        {bannerPreview ? (
                            <img src={bannerPreview} alt="Preview" className="w-full h-full object-cover" />
                        ) : (
                            <div className="text-center p-4">
                                <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                                <p className="text-sm text-gray-400">Click to upload banner</p>
                            </div>
                        )}
                        <input 
                            type="file" 
                            accept="image/*"
                            onChange={handleFileChange}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                        />
                    </div>
                </div>

                <Input
                    label="Event Title"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                />

                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">Description</label>
                    <textarea 
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        rows={4}
                        className="w-full px-4 py-2 bg-dark-input/50 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <Input
                        label="Date"
                        name="event_date"
                        type="date"
                        value={formData.event_date}
                        onChange={handleChange}
                        required
                        icon={<Calendar className="text-gray-400" />}
                    />
                     <Input
                        label="Time"
                        name="event_time"
                        type="time"
                        value={formData.event_time}
                        onChange={handleChange}
                        required
                        icon={<Clock className="text-gray-400" />}
                    />
                </div>

                <Input
                    label="Location"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    placeholder="e.g. Main Hall, Rooftop"
                    icon={<MapPin className="text-gray-400" />}
                />

                <div className="pt-4 border-t border-white/10">
                     <label className="flex items-center justify-between cursor-pointer">
                        <span className="text-white font-medium">Active Status</span>
                        <input 
                            type="checkbox" 
                            name="is_active"
                            checked={formData.is_active}
                            onChange={handleChange}
                            className="w-5 h-5 rounded border-gray-600 text-primary-500 focus:ring-primary-500 bg-gray-700"
                        />
                    </label>
                    <p className="text-xs text-gray-500 mt-1">Inactive events will be hidden from the website.</p>
                </div>

                <div className="flex justify-end gap-3 pt-4">
                    <Button variant="ghost" onClick={onClose} type="button">
                        Cancel
                    </Button>
                    <Button type="submit" isLoading={loading}>
                        {event ? 'Update Event' : 'Create Event'}
                    </Button>
                </div>
            </form>
        </Drawer>
    );
};

export default EventDrawer;
