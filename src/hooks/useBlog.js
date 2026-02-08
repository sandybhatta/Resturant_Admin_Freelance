import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { toast } from 'react-hot-toast';

export const useBlog = () => {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchPosts = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('blog_posts')
                .select('*')
                .order('created_at', { ascending: false });
            
            if (error) throw error;
            setPosts(data || []);
        } catch (error) {
            console.error(error);
            toast.error('Failed to load blog posts');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPosts();
    }, []);

    const createPost = async (postData, imageFile) => {
        try {
            let imageUrl = postData.featured_image_url || '';

            if (imageFile) {
                const fileExt = imageFile.name.split('.').pop();
                const fileName = `${Math.random()}.${fileExt}`;
                const { error: uploadError } = await supabase.storage
                    .from('blog_images')
                    .upload(fileName, imageFile);

                if (uploadError) throw uploadError;

                const { data: { publicUrl } } = supabase.storage
                    .from('blog_images')
                    .getPublicUrl(fileName);
                
                imageUrl = publicUrl;
            }

            const { data, error } = await supabase
                .from('blog_posts')
                .insert([{ ...postData, featured_image_url: imageUrl }])
                .select();

            if (error) throw error;
            setPosts(prev => [data[0], ...prev]);
            toast.success('Post created');
            return true;
        } catch (error) {
            console.error(error);
            toast.error(error.message);
            return false;
        }
    };

    const updatePost = async (id, updates, imageFile) => {
        try {
            let imageUrl = updates.featured_image_url;

            if (imageFile) {
                const fileExt = imageFile.name.split('.').pop();
                const fileName = `${Math.random()}.${fileExt}`;
                const { error: uploadError } = await supabase.storage
                    .from('blog_images')
                    .upload(fileName, imageFile);

                if (uploadError) throw uploadError;

                const { data: { publicUrl } } = supabase.storage
                    .from('blog_images')
                    .getPublicUrl(fileName);
                
                imageUrl = publicUrl;
            }

            const { error } = await supabase
                .from('blog_posts')
                .update({ ...updates, featured_image_url: imageUrl })
                .eq('id', id);

            if (error) throw error;
            
            setPosts(prev => prev.map(p => p.id === id ? { ...p, ...updates, featured_image_url: imageUrl } : p));
            toast.success('Post updated');
            return true;
        } catch (error) {
            console.error(error);
            toast.error(error.message);
            return false;
        }
    };

    const deletePost = async (id) => {
        try {
            const { error } = await supabase.from('blog_posts').delete().eq('id', id);
            if (error) throw error;
            setPosts(prev => prev.filter(p => p.id !== id));
            toast.success('Post deleted');
        } catch (error) {
            toast.error('Failed to delete post');
        }
    };

    const togglePublish = async (id, currentStatus) => {
        try {
             const { error } = await supabase
                .from('blog_posts')
                .update({ is_published: !currentStatus })
                .eq('id', id);

            if (error) throw error;
            setPosts(prev => prev.map(p => p.id === id ? { ...p, is_published: !currentStatus } : p));
            toast.success(currentStatus ? 'Post unpublished' : 'Post published');
        } catch (error) {
            toast.error('Status update failed');
        }
    }

    return { posts, loading, createPost, updatePost, deletePost, togglePublish };
};
