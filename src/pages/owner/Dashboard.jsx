import React, { useState, useEffect } from 'react';
import { getOwnerDashboard, changePassword } from '../../services/api';
import toast from 'react-hot-toast';

const OwnerDashboard = () => {
    const [dashboardData, setDashboardData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [passwordData, setPasswordData] = useState({ currentPassword: '', newPassword: '' });

    useEffect(() => {
        loadDashboard();
    }, []);

    const loadDashboard = async () => {
        try {
            const response = await getOwnerDashboard();
            console.log('Dashboard data:', response.data);
            setDashboardData(response.data);
        } catch (error) {
            toast.error('Failed to load dashboard data');
        } finally {
            setLoading(false);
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

    if (loading) {
        return <div style={styles.loading}>Loading dashboard...</div>;
    }

    return (
        <div>
            <div style={styles.header}>
                <h2>Store Owner Dashboard</h2>
                <div>
                    <button onClick={() => setShowPasswordModal(true)} style={styles.changePwBtn}>
                        Change Password
                    </button>
                    <button onClick={logout} style={styles.logoutBtn}>
                        Logout
                    </button>
                </div>
            </div>

            {dashboardData && dashboardData.store_info ? (
                <>
                    <div style={styles.storeInfo}>
                        <h3>Your Store: {dashboardData.store_info.name}</h3>
                        <p><strong>Address:</strong> {dashboardData.store_info.address}</p>
                        <div style={styles.averageRating}>
                            <strong>Average Rating:</strong> {dashboardData.average_rating?.toFixed(1) || '0.0'} ★
                        </div>
                    </div>

                    <div style={styles.ratingsSection}>
                        <h3>Customer Ratings ({dashboardData.ratings?.length || 0})</h3>
                        {dashboardData.ratings && dashboardData.ratings.length > 0 ? (
                            <div style={styles.tableWrapper}>
                                <table style={styles.table}>
                                    <thead>
                                        <tr>
                                            <th>Customer Name</th>
                                            <th>Email</th>
                                            <th>Rating</th>
                                            <th>Submitted On</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {dashboardData.ratings.map((rating, index) => (
                                            <tr key={index}>
                                                <td>{rating.name || 'Unknown'}</td>
                                                <td>{rating.email || 'No email'}</td>
                                                <td>
                                                    <span style={styles.ratingBadge}>
                                                        {rating.rating} ★
                                                    </span>
                                                </td>
                                                <td>{rating.created_at ? new Date(rating.created_at).toLocaleDateString() : 'N/A'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <p style={styles.noRatings}>No ratings yet for your store</p>
                        )}
                    </div>
                </>
            ) : (
                <div style={styles.storeInfo}>
                    <h3>No store assigned to this owner</h3>
                    <p>Please contact admin to assign a store to your account.</p>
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
    loading: {
        textAlign: 'center',
        padding: '50px',
        fontSize: '18px',
    },
    storeInfo: {
        backgroundColor: '#fff',
        margin: '20px',
        padding: '20px',
        borderRadius: '8px',
        boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
    },
    averageRating: {
        marginTop: '15px',
        paddingTop: '15px',
        borderTop: '1px solid #eee',
        fontSize: '18px',
    },
    ratingsSection: {
        backgroundColor: '#fff',
        margin: '20px',
        padding: '20px',
        borderRadius: '8px',
        boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
    },
    tableWrapper: {
        overflow: 'auto',
        marginTop: '15px',
    },
    table: {
        width: '100%',
        borderCollapse: 'collapse',
    },
    ratingBadge: {
        display: 'inline-block',
        padding: '4px 8px',
        backgroundColor: '#f39c12',
        color: '#fff',
        borderRadius: '4px',
        fontSize: '14px',
    },
    noRatings: {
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

export default OwnerDashboard;