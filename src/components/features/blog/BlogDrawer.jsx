import React, { useState, useEffect } from 'react';
import Drawer from '../../common/Drawer';
import Input from '../../common/Input';
import Button from '../../common/Button';
import { Upload, Type, FileText, Image as ImageIcon } from 'lucide-react';

const BlogDrawer = ({ isOpen, onClose, post, onSave }) => {
    const [formData, setFormData] = useState({
        title: '',
        slug: '',
        content: '',
        category: '',
        featured_image_url: '',
        is_published: false
    });
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (post) {
            setFormData({
                title: post.title || '',
                slug: post.slug || '',
                content: post.content || '',
                category: post.category || '',
                featured_image_url: post.featured_image_url || '',
                is_published: post.is_published
            });
            setImagePreview(post.featured_image_url || '');
        } else {
             setFormData({
                title: '',
                slug: '',
                content: '',
                category: '',
                featured_image_url: '',
                is_published: false
            });
            setImagePreview('');
        }
        setImageFile(null);
    }, [post, isOpen]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
        
        // Auto-generate slug from title
        if (name === 'title' && !post) {
             setFormData(prev => ({
                 ...prev,
                 slug: value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')
             }));
        }
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        await onSave(formData, imageFile);
        setLoading(false);
        onClose();
    };

    return (
        <Drawer
            isOpen={isOpen}
            onClose={onClose}
            title={post ? 'Edit Post' : 'Create New Post'}
            size="lg"
        >
            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Image Upload */}
                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">Featured Image</label>
                    <div className="w-full h-48 rounded-xl bg-white/5 border border-white/10 flex flex-col items-center justify-center overflow-hidden relative group">
                        {imagePreview ? (
                            <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                        ) : (
                            <div className="text-center p-4">
                                <ImageIcon className="w-10 h-10 text-gray-400 mx-auto mb-2" />
                                <p className="text-sm text-gray-400">Click to upload image</p>
                            </div>
                        )}
                        <input 
                            type="file" 
                            accept="image/*"
                            onChange={handleImageChange}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                        />
                    </div>
                </div>

                <Input
                    label="Title"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                    icon={<Type className="text-gray-400" />}
                />

                <Input
                    label="Slug (URL Friendly)"
                    name="slug"
                    value={formData.slug}
                    onChange={handleChange}
                    required
                    className="font-mono text-sm"
                />

                <Input
                     label="Category"
                     name="category"
                     value={formData.category}
                     onChange={handleChange}
                     placeholder="e.g. Recipes, News"
                />

                <div className="space-y-2">
                     <label className="text-sm font-medium text-gray-300">Content</label>
                     <div className="relative">
                        <textarea 
                            name="content"
                            value={formData.content}
                            onChange={handleChange}
                            rows={10}
                            className="w-full px-4 py-2 bg-dark-input/50 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 font-mono text-sm leading-relaxed"
                            placeholder="Write your post content here... (Markdown supported)"
                        />
                        <FileText className="absolute top-3 right-3 w-4 h-4 text-gray-500 pointer-events-none" />
                     </div>
                </div>

                <div className="pt-4 border-t border-white/10">
                     <label className="flex items-center justify-between cursor-pointer">
                        <span className="text-white font-medium">Publish Immediately</span>
                        <input 
                            type="checkbox" 
                            name="is_published"
                            checked={formData.is_published}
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
                        {post ? 'Update Post' : 'Create Post'}
                    </Button>
                </div>
            </form>
        </Drawer>
    );
};

export default BlogDrawer;
