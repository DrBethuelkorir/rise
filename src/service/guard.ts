import React from 'react';
import { Navigate, useLocation } from 'react-router-dom'; 
import ApiService from './ApiService';

export const ProtectedRoute = ({ element: Component }: { element: React.ReactElement }) => {
    const location = useLocation();

    return ApiService.isAuthenticated() ? (
        Component
    ) : (
        React.createElement(Navigate, { to: "/login", replace: true, state: { from: location } })
    );
};
export const AdminRoute = ({ element: Component }: { element: React.ReactElement }) => {
    const location = useLocation();

    return ApiService.isAuthenticated() && ApiService.isAdmin() ? (
        Component
    ) : (
        React.createElement(Navigate, { to: "/login", replace: true, state: { from: location } })
    );
}