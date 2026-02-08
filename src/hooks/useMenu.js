import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { toast } from 'react-hot-toast';

export const useMenu = () => {
  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('menu_categories')
        .select('*')
        .order('name');
      if (error) throw error;
      setCategories(data || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
      toast.error('Failed to load categories');
    }
  };

  const fetchItems = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('menu_items')
        .select(`
          *,
          category:menu_categories(name)
        `)
        .order('name');
      if (error) throw error;
      setItems(data || []);
    } catch (error) {
      console.error('Error fetching menu items:', error);
      toast.error('Failed to load menu items');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
    fetchItems();
  }, []);

  // Category Operations
  const createCategory = async (name) => {
    try {
      const { data, error } = await supabase.from('menu_categories').insert([{ name }]).select();
      if (error) throw error;
      setCategories(prev => [...prev, data[0]]);
      toast.success('Category created');
      return true;
    } catch (error) {
      toast.error(error.message);
      return false;
    }
  };

  const updateCategory = async (id, name) => {
    try {
      const { error } = await supabase.from('menu_categories').update({ name }).eq('id', id);
      if (error) throw error;
      setCategories(prev => prev.map(c => c.id === id ? { ...c, name } : c));
      toast.success('Category updated');
      return true;
    } catch (error) {
      toast.error(error.message);
      return false;
    }
  };

  const deleteCategory = async (id) => {
    try {
       // Check for items first handled by DB constraints usually, but good to catch
      const { error } = await supabase.from('menu_categories').delete().eq('id', id);
      if (error) throw error;
      setCategories(prev => prev.filter(c => c.id !== id));
      toast.success('Category deleted');
    } catch (error) {
      toast.error('Failed to delete (might have items)');
    }
  };

  // Item Operations
  const createItem = async (itemData, imageFile) => {
    try {
      let imageUrl = itemData.image_url;

      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('menu_items')
          .upload(fileName, imageFile);

        if (uploadError) throw uploadError;
        
        const { data: { publicUrl } } = supabase.storage
          .from('menu_items')
          .getPublicUrl(fileName);
        
        imageUrl = publicUrl;
      }

      const { data, error } = await supabase
        .from('menu_items')
        .insert([{ ...itemData, image_url: imageUrl }])
        .select();

      if (error) throw error;
      
      // Refresh to get category name join
      fetchItems();
      toast.success('Menu item created');
      return true;
    } catch (error) {
      console.error(error);
      toast.error(error.message);
      return false;
    }
  };

  const updateItem = async (id, updates, imageFile) => {
    try {
      let imageUrl = updates.image_url;

      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const { error: uploadError } = await supabase.storage
          .from('menu_items')
          .upload(fileName, imageFile);

        if (uploadError) throw uploadError;
        
        const { data: { publicUrl } } = supabase.storage
          .from('menu_items')
          .getPublicUrl(fileName);
        
        imageUrl = publicUrl;
      }

      const { error } = await supabase
        .from('menu_items')
        .update({ ...updates, image_url: imageUrl })
        .eq('id', id);

      if (error) throw error;
      fetchItems();
      toast.success('Menu item updated');
      return true;
    } catch (error) {
      console.error(error);
      toast.error(error.message);
      return false;
    }
  };

  const deleteItem = async (id) => {
    try {
      const { error } = await supabase.from('menu_items').delete().eq('id', id);
      if (error) throw error;
      setItems(prev => prev.filter(i => i.id !== id));
      toast.success('Menu item deleted');
    } catch (error) {
      toast.error(error.message);
    }
  };

  return {
    categories,
    items,
    loading,
    createCategory,
    updateCategory,
    deleteCategory,
    createItem,
    updateItem,
    deleteItem
  };
};
