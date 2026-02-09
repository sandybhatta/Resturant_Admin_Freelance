import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { supabase } from '../../lib/supabase';
import { Loader2 } from 'lucide-react';

const ProtectedRoute = () => {
  const { user, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-dark-bg">
        <Loader2 className="w-8 h-8 text-primary-400 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  if (!isAdmin) {
    // Ideally this shouldn't happen if login page checks role, but for safety:
    return (
        <div className="h-screen w-full flex flex-col items-center justify-center bg-dark-bg text-white">
            <h1 className="text-2xl font-bold text-red-500 mb-2">Access Denied</h1>
            <p className="text-gray-400">You do not have permission to view this page.</p>
            <button 
                onClick={() => supabase.auth.signOut()}
                className="mt-4 px-4 py-2 bg-white/10 rounded-lg hover:bg-white/20 transition-all"
            >
                Sign Out
            </button>
        </div>
    );
  }

  return <Outlet />;
};

export default ProtectedRoute;
