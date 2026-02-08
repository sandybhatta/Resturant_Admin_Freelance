import React, { useState, useEffect } from 'react';
import Drawer from '../../common/Drawer';
import Input from '../../common/Input';
import Button from '../../common/Button';
import { Tag, Calendar } from 'lucide-react';

const CouponDrawer = ({ isOpen, onClose, onSave, coupon }) => {
    const [formData, setFormData] = useState({
        code: '',
        discount_percentage: '',
        max_discount: '',
        expiry_date: '',
        is_active: true
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (coupon) {
            setFormData({
                code: coupon.code || '',
                discount_percentage: coupon.discount_percentage?.toString() || '',
                max_discount: coupon.max_discount?.toString() || '',
                expiry_date: coupon.expiry_date ? coupon.expiry_date.split('T')[0] : '',
                is_active: coupon.is_active
            });
        } else {
            setFormData({
                code: '',
                discount_percentage: '',
                max_discount: '',
                expiry_date: '',
                is_active: true
            });
        }
    }, [coupon, isOpen]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        const success = await onSave({
            ...formData,
            code: formData.code.toUpperCase(),
            discount_percentage: parseInt(formData.discount_percentage),
            max_discount: parseFloat(formData.max_discount),
        });
        setLoading(false);
        if (success) {
            if (!coupon) {
                setFormData({
                    code: '',
                    discount_percentage: '',
                    max_discount: '',
                    expiry_date: '',
                    is_active: true
                });
            }
            onClose();
        }
    };

    return (
        <Drawer
            isOpen={isOpen}
            onClose={onClose}
            title={coupon ? "Edit Coupon" : "Create New Coupon"}
            size="sm"
        >
            <form onSubmit={handleSubmit} className="space-y-6">
                <Input
                    label="Coupon Code"
                    name="code"
                    value={formData.code}
                    onChange={handleChange}
                    placeholder="e.g. SUMMER50"
                    uppercase
                    required
                    icon={<Tag className="text-gray-400" />}
                />

                <div className="grid grid-cols-2 gap-4">
                     <Input
                        label="Discount %"
                        name="discount_percentage"
                        type="number"
                        min="1"
                        max="100"
                        value={formData.discount_percentage}
                        onChange={handleChange}
                        required
                    />
                     <Input
                        label="Max Discount ($)"
                        name="max_discount"
                        type="number"
                        step="0.01"
                        value={formData.max_discount}
                        onChange={handleChange}
                        required
                    />
                </div>

                <Input
                    label="Expiry Date"
                    name="expiry_date"
                    type="date"
                    value={formData.expiry_date}
                    onChange={handleChange}
                    required
                    icon={<Calendar className="text-gray-400" />}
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
                </div>

                <div className="flex justify-end gap-3 pt-4">
                    <Button variant="ghost" onClick={onClose} type="button">
                        Cancel
                    </Button>
                    <Button type="submit" isLoading={loading}>
                        {coupon ? 'Update Coupon' : 'Create Coupon'}
                    </Button>
                </div>
            </form>
        </Drawer>
    );
};

export default CouponDrawer;
