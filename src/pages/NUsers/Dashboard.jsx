import React, { useState, useEffect } from 'react';
import { getAllStores, submitStoreRating, changePassword } from '../../services/api';
import toast from 'react-hot-toast';

const UserDashboard = () => {
    const [stores, setStores] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState({ sortField: 'name', sortDir: 'asc' });
    const [loading, setLoading] = useState(false);
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [passwordData, setPasswordData] = useState({ currentPassword: '', newPassword: '' });

    useEffect(() => {
        loadStores();
    }, [searchTerm, sortConfig]);

    const loadStores = async () => {
        setLoading(true);
        try {
            const params = { search: searchTerm, sortBy: sortConfig.sortField, sortOrder: sortConfig.sortDir };
            const response = await getAllStores(params);
            console.log('Stores data:', response.data);
            setStores(response.data);
        } catch (error) {
            toast.error('Failed to load stores');
        } finally {
            setLoading(false);
        }
    };

    const handleRatingSubmit = async (storeId, rating) => {
        try {
            await submitStoreRating({ storeId, rating });
            toast.success('Rating submitted!');
            loadStores();
        } catch (error) {
            toast.error('Failed to submit rating');
        }
    };

    const handlePasswordUpdate = async (e) => {
        e.preventDefault();
        const passRegex = /^(?=.*[A-Z])(?=.*[!@#$%^&*]).{8,16}$/;
        if (!passRegex.test(passwordData.newPassword)) {
            toast.error('Password must be 8-16 chars with uppercase and special character');
            return;
        }
        
        try {
            await changePassword(passwordData);
            toast.success('Password updated successfully');
            setShowPasswordModal(false);
            setPasswordData({ currentPassword: '', newPassword: '' });
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to update password');
        }
    };

    const logout = () => {
        localStorage.clear();
        window.location.href = '/login';
    };

    const userName = localStorage.getItem('userName');

    return (
        <div>
            <div style={styles.header}>
                <h2>Welcome, {userName}</h2>
                <div>
                    <button onClick={() => setShowPasswordModal(true)} style={styles.changePwBtn}>
                        Change Password
                    </button>
                    <button onClick={logout} style={styles.logoutBtn}>
                        Logout
                    </button>
                </div>
            </div>

            <div style={styles.searchBar}>
                <input
                    type="text"
                    placeholder="Search stores by name or address..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={styles.searchInput}
                />
                <div style={styles.sortControls}>
                    <label>Sort by: </label>
                    <select 
                        value={sortConfig.sortField} 
                        onChange={(e) => setSortConfig({...sortConfig, sortField: e.target.value})}
                        style={styles.sortSelect}
                    >
                        <option value="name">Name</option>
                        <option value="address">Address</option>
                        <option value="overall_rating">Rating</option>
                    </select>
                    <button 
                        onClick={() => setSortConfig({...sortConfig, sortDir: sortConfig.sortDir === 'asc' ? 'desc' : 'asc'})}
                        style={styles.sortDirBtn}
                    >
                        {sortConfig.sortDir === 'asc' ? '↑ Asc' : '↓ Desc'}
                    </button>
                </div>
            </div>

            {loading ? (
                <p style={styles.loading}>Loading stores...</p>
            ) : (
                <div style={styles.storeGrid}>
                    {stores.map((store) => (
                        <div key={store.id} style={styles.storeCard}>
                            <h3 style={styles.storeName}>{store.name || store.store_name || 'Unnamed Store'}</h3>
                            <p><strong>Address:</strong> {store.address || store.store_address || 'Address not available'}</p>
                            <p><strong>Overall Rating:</strong> {parseFloat(store.overall_rating || 0).toFixed(1)} ★</p>
                            {store.user_rating && (
                                <p><strong>Your Rating:</strong> {store.user_rating} ★</p>
                            )}
                            <div style={styles.ratingSection}>
                                <label>Rate this store: </label>
                                <select 
                                    onChange={(e) => handleRatingSubmit(store.id, parseInt(e.target.value))}
                                    value={store.user_rating || ''}
                                    style={styles.ratingSelect}
                                >
                                    <option value="">Select rating</option>
                                    <option value="1">1 ★</option>
                                    <option value="2">2 ★★</option>
                                    <option value="3">3 ★★★</option>
                                    <option value="4">4 ★★★★</option>
                                    <option value="5">5 ★★★★★</option>
                                </select>
                            </div>
                        </div>
                    ))}
                    {stores.length === 0 && (
                        <p style={styles.noStores}>No stores found</p>
                    )}
                </div>
            )}

            {showPasswordModal && (
                <div style={styles.modal} onClick={() => setShowPasswordModal(false)}>
                    <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                        <h3>Change Password</h3>
                        <form onSubmit={handlePasswordUpdate}>
                            <input
                                type="password"
                                placeholder="Current Password"
                                value={passwordData.currentPassword}
                                onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                                style={styles.modalInput}
                                required
                            />
                            <input
                                type="password"
                                placeholder="New Password (8-16 chars, uppercase & special)"
                                value={passwordData.newPassword}
                                onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                                style={styles.modalInput}
                                required
                            />
                            <div style={styles.modalButtons}>
                                <button type="submit" style={styles.modalSubmit}>Update</button>
                                <button type="button" onClick={() => setShowPasswordModal(false)} style={styles.modalCancel}>Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

const styles = {
    header: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '20px',
        backgroundColor: '#fff',
        borderBottom: '1px solid #ddd',
    },
    changePwBtn: {
        padding: '8px 16px',
        marginRight: '10px',
        backgroundColor: '#ffc107',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer',
    },
    logoutBtn: {
        padding: '8px 16px',
        backgroundColor: '#dc3545',
        color: '#fff',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer',
    },
    searchBar: {
        padding: '20px',
        backgroundColor: '#fff',
        margin: '20px',
        borderRadius: '8px',
        display: 'flex',
        gap: '15px',
        flexWrap: 'wrap',
    },
    searchInput: {
        flex: 2,
        padding: '10px',
        border: '1px solid #ddd',
        borderRadius: '4px',
        fontSize: '16px',
    },
    sortControls: {
        display: 'flex',
        gap: '10px',
        alignItems: 'center',
    },
    sortSelect: {
        padding: '8px',
        border: '1px solid #ddd',
        borderRadius: '4px',
    },
    sortDirBtn: {
        padding: '8px 16px',
        backgroundColor: '#6c757d',
        color: '#fff',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer',
    },
    loading: {
        textAlign: 'center',
        padding: '40px',
    },
    storeGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
        gap: '20px',
        padding: '20px',
    },
    storeCard: {
        backgroundColor: '#fff',
        padding: '20px',
        borderRadius: '8px',
        boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
    },
    storeName: {
        marginBottom: '10px',
        color: '#333',
    },
    ratingSection: {
        marginTop: '15px',
        paddingTop: '15px',
        borderTop: '1px solid #eee',
    },
    ratingSelect: {
        marginLeft: '10px',
        padding: '5px',
        borderRadius: '4px',
    },
    noStores: {
        textAlign: 'center',
        padding: '40px',
        color: '#999',
    },
    modal: {
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.5)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000,
    },
    modalContent: {
        backgroundColor: '#fff',
        padding: '30px',
        borderRadius: '8px',
        width: '400px',
    },
    modalInput: {
        width: '100%',
        padding: '10px',
        margin: '10px 0',
        border: '1px solid #ddd',
        borderRadius: '4px',
    },
    modalButtons: {
        display: 'flex',
        gap: '10px',
        marginTop: '20px',
    },
    modalSubmit: {
        flex: 1,
        padding: '10px',
        backgroundColor: '#28a745',
        color: '#fff',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer',
    },
    modalCancel: {
        flex: 1,
        padding: '10px',
        backgroundColor: '#6c757d',
        color: '#fff',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer',
    },
};

export default UserDashboard;