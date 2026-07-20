import React from 'react';
import { Navigate, useLocation } from 'react-router-dom'; 
import ApiService from './ApiService';

// ✅ Protected Route – For authenticated users only
export const ProtectedRoute = ({ element: Component }: { element: React.ReactElement }) => {
    const location = useLocation();

    if (!ApiService.isAuthenticated()) {
        return React.createElement(Navigate, { 
            to: "/login", 
            replace: true, 
            state: { from: location } 
        });
    }

    return Component;
};

// ✅ Admin Route – For admin users only
export const AdminRoute = ({ element: Component }: { element: React.ReactElement }) => {
    const location = useLocation();

    // Check 1: Not authenticated → go to login
    if (!ApiService.isAuthenticated()) {
        return React.createElement(Navigate, { 
            to: "/login", 
            replace: true, 
            state: { from: location } 
        });
    }

    // Check 2: Authenticated but NOT admin → go to home
    if (!ApiService.isAdmin()) {
        console.warn('🔒 Admin access denied for user with role:', localStorage.getItem('role'));
        return React.createElement(Navigate, { 
            to: "/", 
            replace: true,
            state: { error: "You do not have admin privileges" }
        });
    }

    // Check 3: Authenticated AND admin → show component
    return Component;
};