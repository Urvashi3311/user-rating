import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Login from '../pages/Login';
import SignUp from '../pages/SignUp';
import AdminDashboard from '../pages/admin/Dashboard';
import UserDashboard from '../pages/NUsers/Dashboard';
import OwnerDashboard from '../pages/owner/Dashboard';

const PrivateRoute = ({ children, allowedRole }) => {
    const token = localStorage.getItem('token');
    const userRole = localStorage.getItem('userRole');
    
    if (!token) {
        return <Navigate to="/login" />;
    }
    
    if (allowedRole && userRole !== allowedRole) {
        return <Navigate to="/login" />;
    }
    
    return children;
};

const AppRoutes = () => {
    return (
        <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<SignUp />} />
            <Route 
                path="/admin/*" 
                element={
                    <PrivateRoute allowedRole="admin">
                        <AdminDashboard />
                    </PrivateRoute>
                } 
            />
            <Route 
                path="/user/*" 
                element={
                    <PrivateRoute allowedRole="normal">
                        <UserDashboard />
                    </PrivateRoute>
                } 
            />
            <Route 
                path="/owner/*" 
                element={
                    <PrivateRoute allowedRole="store_owner">
                        <OwnerDashboard />
                    </PrivateRoute>
                } 
            />
            <Route path="/" element={<Navigate to="/login" />} />
        </Routes>
    );
};

export default AppRoutes;