import React, { useState, useEffect } from 'react';
import Drawer from '../../common/Drawer';
import Input from '../../common/Input';
import Button from '../../common/Button';
import { useMenu } from '../../../hooks/useMenu';
import { Upload, X } from 'lucide-react';

const MenuItemDrawer = ({ isOpen, onClose, item, onSave, categories }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category_id: '',
    image_url: '',
    is_available: true,
    is_featured: false,
    is_special: false,
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (item) {
      setFormData({
        name: item.name || '',
        description: item.description || '',
        price: item.price || '',
        category_id: item.category_id || '',
        image_url: item.image_url || '',
        is_available: item.is_available,
        is_featured: item.is_featured,
        is_special: item.is_special,
      });
      setImagePreview(item.image_url || '');
    } else {
      setFormData({
        name: '',
        description: '',
        price: '',
        category_id: '',
        image_url: '',
        is_available: true,
        is_featured: false,
        is_special: false,
      });
      setImagePreview('');
    }
    setImageFile(null);
  }, [item, isOpen]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      // Reset image_url to empty to ensure logic knows we are uploading new
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await onSave({ ...formData, price: parseFloat(formData.price) }, imageFile);
    setLoading(false);
    onClose();
  };

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title={item ? 'Edit Menu Item' : 'New Menu Item'}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Image Upload */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-300">Item Image</label>
          <div className="flex items-center gap-4">
            <div className="w-24 h-24 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden relative group">
              {imagePreview ? (
                <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <Upload className="w-8 h-8 text-gray-500" />
              )}
               <input 
                type="file" 
                accept="image/*"
                onChange={handleImageChange}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
            </div>
            <div className="flex-1">
               <p className="text-sm text-gray-400 mb-2">Click image to upload. Max 2MB.</p>
               {imageFile && (
                   <Button size="sm" variant="ghost" onClick={() => { setImageFile(null); setImagePreview(item?.image_url || ''); }}>
                       Remove
                   </Button>
               )}
            </div>
          </div>
        </div>

        <Input
          label="Name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          required
        />

        <div className="space-y-2">
             <label className="text-sm font-medium text-gray-300">Description</label>
             <textarea 
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={3}
                className="w-full px-4 py-2 bg-dark-input/50 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
             />
        </div>

        <div className="grid grid-cols-2 gap-4">
            <Input
                label="Price ($)"
                name="price"
                type="number"
                step="0.01"
                value={formData.price}
                onChange={handleChange}
                required
            />
            
            <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300">Category</label>
                <select 
                    name="category_id"
                    value={formData.category_id}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 bg-dark-input/50 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                    required
                >
                    <option value="">Select Category</option>
                    {categories.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                </select>
            </div>
        </div>

        {/* Toggles */}
        <div className="space-y-4 pt-4 border-t border-white/10">
            <label className="flex items-center justify-between cursor-pointer">
                <span className="text-white">Available</span>
                <input 
                    type="checkbox" 
                    name="is_available"
                    checked={formData.is_available}
                    onChange={handleChange}
                    className="w-5 h-5 rounded border-gray-600 text-primary-500 focus:ring-primary-500 bg-gray-700"
                />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
                <span className="text-white">Featured (Homepage)</span>
                <input 
                    type="checkbox" 
                    name="is_featured"
                    checked={formData.is_featured}
                    onChange={handleChange}
                    className="w-5 h-5 rounded border-gray-600 text-primary-500 focus:ring-primary-500 bg-gray-700"
                />
            </label>
             <label className="flex items-center justify-between cursor-pointer">
                <span className="text-white">Special (Highlighted)</span>
                <input 
                    type="checkbox" 
                    name="is_special"
                    checked={formData.is_special}
                    onChange={handleChange}
                    className="w-5 h-5 rounded border-gray-600 text-primary-500 focus:ring-primary-500 bg-gray-700"
                />
            </label>
        </div>

        <div className="flex justify-end gap-3 pt-6">
          <Button variant="ghost" onClick={onClose} type="button">
            Cancel
          </Button>
          <Button type="submit" isLoading={loading}>
            {item ? 'Update Item' : 'Create Item'}
          </Button>
        </div>
      </form>
    </Drawer>
  );
};

export default MenuItemDrawer;
