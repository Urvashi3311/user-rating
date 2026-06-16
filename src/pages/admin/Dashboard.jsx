import React, { useState, useEffect } from 'react';
import { getAdminStats } from '../../services/api';
import Stores from './Stores';
import Users from './Users';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
    const [currentView, setCurrentView] = useState('dashboard');
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalStores: 0,
        totalRatings: 0,
    });

    useEffect(() => {
        if (currentView === 'dashboard') {
            loadStats();
        }
    }, [currentView]);

    const loadStats = async () => {
        try {
            const response = await getAdminStats();
            setStats(response.data);
        } catch (error) {
            toast.error('Failed to load dashboard stats');
        }
    };

    const handleLogout = () => {
        localStorage.clear();
        window.location.href = '/login';
    };

    return (
        <div style={styles.container}>
            <div style={styles.sidebar}>
                <h3 style={styles.sidebarTitle}>Admin Panel</h3>
                <button 
                    onClick={() => setCurrentView('dashboard')} 
                    style={{...styles.navBtn, ...(currentView === 'dashboard' && styles.activeBtn)}}
                >
                    Dashboard
                </button>
                <button 
                    onClick={() => setCurrentView('stores')} 
                    style={{...styles.navBtn, ...(currentView === 'stores' && styles.activeBtn)}}
                >
                    Manage Stores
                </button>
                <button 
                    onClick={() => setCurrentView('users')} 
                    style={{...styles.navBtn, ...(currentView === 'users' && styles.activeBtn)}}
                >
                    Manage Users
                </button>
                <button 
                    onClick={() => setCurrentView('addUser')} 
                    style={{...styles.navBtn, ...(currentView === 'addUser' && styles.activeBtn)}}
                >
                    Add New User
                </button>
                <button 
                    onClick={() => setCurrentView('addStore')} 
                    style={{...styles.navBtn, ...(currentView === 'addStore' && styles.activeBtn)}}
                >
                    Add New Store
                </button>
                <button onClick={handleLogout} style={styles.logoutBtn}>
                    Logout
                </button>
            </div>
            
            <div style={styles.mainContent}>
                {currentView === 'dashboard' && (
                    <div style={styles.statsGrid}>
                        <div style={styles.statCard}>
                            <h3>Total Users</h3>
                            <p>{stats.totalUsers}</p>
                        </div>
                        <div style={styles.statCard}>
                            <h3>Total Stores</h3>
                            <p>{stats.totalStores}</p>
                        </div>
                        <div style={styles.statCard}>
                            <h3>Total Ratings</h3>
                            <p>{stats.totalRatings}</p>
                        </div>
                    </div>
                )}
                {currentView === 'stores' && <Stores />}
                {currentView === 'users' && <Users />}
                {currentView === 'addUser' && <AddUserForm />}
                {currentView === 'addStore' && <AddStoreForm />}
            </div>
        </div>
    );
};

const AddUserForm = () => {
    const [form, setForm] = useState({
        name: '',
        email: '',
        password: '',
        address: '',
        role: 'normal',
    });
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (form.name.length < 20 || form.name.length > 60) {
            toast.error('Name must be between 20 and 60 characters');
            return;
        }
        
        const passRegex = /^(?=.*[A-Z])(?=.*[!@#$%^&*]).{8,16}$/;
        if (!passRegex.test(form.password)) {
            toast.error('Password must be 8-16 chars with uppercase and special character');
            return;
        }
        
        setSubmitting(true);
        try {
            const { addNewUser } = await import('../../services/api');
            await addNewUser(form);
            toast.success('User added successfully');
            setForm({ name: '', email: '', password: '', address: '', role: 'normal' });
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to add user');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div style={styles.formCard}>
            <h3>Add New User</h3>
            <form onSubmit={handleSubmit} style={styles.form}>
                <input
                    type="text"
                    placeholder="Full Name (20-60 chars)"
                    value={form.name}
                    onChange={(e) => setForm({...form, name: e.target.value})}
                    style={styles.input}
                    required
                />
                <input
                    type="email"
                    placeholder="Email"
                    value={form.email}
                    onChange={(e) => setForm({...form, email: e.target.value})}
                    style={styles.input}
                    required
                />
                <input
                    type="password"
                    placeholder="Password"
                    value={form.password}
                    onChange={(e) => setForm({...form, password: e.target.value})}
                    style={styles.input}
                    required
                />
                <textarea
                    placeholder="Address (max 400 chars)"
                    value={form.address}
                    onChange={(e) => setForm({...form, address: e.target.value})}
                    style={styles.textarea}
                    rows="3"
                />
                <select
                    value={form.role}
                    onChange={(e) => setForm({...form, role: e.target.value})}
                    style={styles.input}
                >
                    <option value="normal">Normal User</option>
                    <option value="admin">Administrator</option>
                    <option value="store_owner">Store Owner</option>
                </select>
                <button type="submit" disabled={submitting} style={styles.submitBtn}>
                    {submitting ? 'Adding...' : 'Add User'}
                </button>
            </form>
        </div>
    );
};

const AddStoreForm = () => {
    const [form, setForm] = useState({
        name: '',
        email: '',
        address: '',
        ownerId: '',
    });
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const { addNewStore } = await import('../../services/api');
            await addNewStore(form);
            toast.success('Store added successfully');
            setForm({ name: '', email: '', address: '', ownerId: '' });
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to add store');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div style={styles.formCard}>
            <h3>Add New Store</h3>
            <form onSubmit={handleSubmit} style={styles.form}>
                <input
                    type="text"
                    placeholder="Store Name"
                    value={form.name}
                    onChange={(e) => setForm({...form, name: e.target.value})}
                    style={styles.input}
                    required
                />
                <input
                    type="email"
                    placeholder="Store Email"
                    value={form.email}
                    onChange={(e) => setForm({...form, email: e.target.value})}
                    style={styles.input}
                    required
                />
                <textarea
                    placeholder="Store Address"
                    value={form.address}
                    onChange={(e) => setForm({...form, address: e.target.value})}
                    style={styles.textarea}
                    rows="3"
                    required
                />
                <input
                    type="number"
                    placeholder="Owner ID (optional)"
                    value={form.ownerId}
                    onChange={(e) => setForm({...form, ownerId: e.target.value})}
                    style={styles.input}
                />
                <button type="submit" disabled={submitting} style={styles.submitBtn}>
                    {submitting ? 'Adding...' : 'Add Store'}
                </button>
            </form>
        </div>
    );
};

const styles = {
    container: {
        display: 'flex',
        minHeight: '100vh',
    },
    sidebar: {
        width: '260px',
        backgroundColor: '#2c3e50',
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
    },
    sidebarTitle: {
        color: '#fff',
        marginBottom: '30px',
        textAlign: 'center',
    },
    navBtn: {
        padding: '12px',
        margin: '5px 0',
        backgroundColor: '#34495e',
        color: '#fff',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer',
        textAlign: 'left',
        fontSize: '14px',
    },
    activeBtn: {
        backgroundColor: '#007bff',
    },
    logoutBtn: {
        padding: '12px',
        marginTop: '30px',
        backgroundColor: '#e74c3c',
        color: '#fff',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer',
    },
    mainContent: {
        flex: 1,
        padding: '30px',
        backgroundColor: '#f5f5f5',
    },
    statsGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '20px',
    },
    statCard: {
        backgroundColor: '#fff',
        padding: '25px',
        borderRadius: '8px',
        textAlign: 'center',
        boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
    },
    formCard: {
        backgroundColor: '#fff',
        padding: '25px',
        borderRadius: '8px',
        maxWidth: '500px',
        margin: '0 auto',
    },
    form: {
        display: 'flex',
        flexDirection: 'column',
        gap: '15px',
    },
    input: {
        padding: '10px',
        border: '1px solid #ddd',
        borderRadius: '4px',
        fontSize: '14px',
    },
    textarea: {
        padding: '10px',
        border: '1px solid #ddd',
        borderRadius: '4px',
        fontSize: '14px',
        fontFamily: 'inherit',
    },
    submitBtn: {
        padding: '12px',
        backgroundColor: '#28a745',
        color: '#fff',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer',
        fontSize: '16px',
    },
};

export default AdminDashboard;