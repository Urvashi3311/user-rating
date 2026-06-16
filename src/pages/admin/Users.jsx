import React, { useState, useEffect } from 'react';
import { getAllUsersAdmin, getUserDetailsById } from '../../services/api';
import toast from 'react-hot-toast';

const Users = () => {
    const [users, setUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [filters, setFilters] = useState({
        name: '',
        email: '',
        address: '',
        role: 'all',
    });
    const [sortConfig, setSortConfig] = useState({
        sortBy: 'name',
        sortOrder: 'ASC',
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        loadUsers();
    }, [filters, sortConfig]);

    const loadUsers = async () => {
        setLoading(true);
        try {
            const params = { ...filters, ...sortConfig };
            const response = await getAllUsersAdmin(params);
            setUsers(response.data);
        } catch (error) {
            toast.error('Failed to load users');
        } finally {
            setLoading(false);
        }
    };

    const handleSort = (column) => {
        setSortConfig({
            sortBy: column,
            sortOrder: sortConfig.sortBy === column && sortConfig.sortOrder === 'ASC' ? 'DESC' : 'ASC',
        });
    };

    const viewUserDetails = async (userId) => {
        try {
            const response = await getUserDetailsById(userId);
            setSelectedUser(response.data);
            setShowModal(true);
        } catch (error) {
            toast.error('Failed to load user details');
        }
    };

    const getRoleBadgeColor = (role) => {
        switch(role) {
            case 'admin': return '#e74c3c';
            case 'store_owner': return '#f39c12';
            default: return '#27ae60';
        }
    };

    return (
        <div>
            <div style={styles.filterSection}>
                <h3>Filter Users</h3>
                <div style={styles.filterRow}>
                    <input
                        type="text"
                        placeholder="Name"
                        value={filters.name}
                        onChange={(e) => setFilters({...filters, name: e.target.value})}
                        style={styles.filterInput}
                    />
                    <input
                        type="text"
                        placeholder="Email"
                        value={filters.email}
                        onChange={(e) => setFilters({...filters, email: e.target.value})}
                        style={styles.filterInput}
                    />
                    <input
                        type="text"
                        placeholder="Address"
                        value={filters.address}
                        onChange={(e) => setFilters({...filters, address: e.target.value})}
                        style={styles.filterInput}
                    />
                    <select
                        value={filters.role}
                        onChange={(e) => setFilters({...filters, role: e.target.value})}
                        style={styles.filterInput}
                    >
                        <option value="all">All Roles</option>
                        <option value="admin">Admin</option>
                        <option value="normal">Normal User</option>
                        <option value="store_owner">Store Owner</option>
                    </select>
                    <button onClick={() => loadUsers()} style={styles.filterBtn}>Apply</button>
                </div>
            </div>

            {loading ? (
                <p style={styles.loading}>Loading users...</p>
            ) : (
                <div style={styles.tableWrapper}>
                    <table style={styles.table}>
                        <thead>
                            <tr>
                                <th onClick={() => handleSort('name')} style={styles.th}>
                                    Name {sortConfig.sortBy === 'name' && (sortConfig.sortOrder === 'ASC' ? '↑' : '↓')}
                                </th>
                                <th onClick={() => handleSort('email')} style={styles.th}>
                                    Email {sortConfig.sortBy === 'email' && (sortConfig.sortOrder === 'ASC' ? '↑' : '↓')}
                                </th>
                                <th onClick={() => handleSort('address')} style={styles.th}>
                                    Address {sortConfig.sortBy === 'address' && (sortConfig.sortOrder === 'ASC' ? '↑' : '↓')}
                                </th>
                                <th onClick={() => handleSort('role')} style={styles.th}>
                                    Role {sortConfig.sortBy === 'role' && (sortConfig.sortOrder === 'ASC' ? '↑' : '↓')}
                                </th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((user) => (
                                <tr key={user.id}>
                                    <td style={styles.td}>{user.name}</td>
                                    <td style={styles.td}>{user.email}</td>
                                    <td style={styles.td}>{user.address || '-'}</td>
                                    <td style={styles.td}>
                                        <span style={{...styles.roleBadge, backgroundColor: getRoleBadgeColor(user.role)}}>
                                            {user.role}
                                        </span>
                                    </td>
                                    <td style={styles.td}>
                                        <button onClick={() => viewUserDetails(user.id)} style={styles.viewBtn}>
                                            View Details
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {users.length === 0 && (
                                <tr>
                                    <td colSpan="5" style={styles.noData}>No users found</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {showModal && selectedUser && (
                <div style={styles.modalOverlay} onClick={() => setShowModal(false)}>
                    <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
                        <h3>User Details</h3>
                        <div style={styles.detailRow}>
                            <strong>Name:</strong> {selectedUser.name}
                        </div>
                        <div style={styles.detailRow}>
                            <strong>Email:</strong> {selectedUser.email}
                        </div>
                        <div style={styles.detailRow}>
                            <strong>Address:</strong> {selectedUser.address || 'Not provided'}
                        </div>
                        <div style={styles.detailRow}>
                            <strong>Role:</strong> {selectedUser.role}
                        </div>
                        {selectedUser.store && (
                            <div style={styles.storeInfo}>
                                <h4>Store Information:</h4>
                                <div><strong>Store Name:</strong> {selectedUser.store.name}</div>
                                <div><strong>Store Address:</strong> {selectedUser.store.address}</div>
                                <div><strong>Store Rating:</strong> {parseFloat(selectedUser.store.rating).toFixed(1)} ★</div>
                            </div>
                        )}
                        <button onClick={() => setShowModal(false)} style={styles.closeBtn}>
                            Close
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

const styles = {
    filterSection: {
        backgroundColor: '#fff',
        padding: '20px',
        borderRadius: '8px',
        marginBottom: '20px',
    },
    filterRow: {
        display: 'flex',
        gap: '10px',
        flexWrap: 'wrap',
        marginTop: '10px',
    },
    filterInput: {
        flex: 1,
        minWidth: '150px',
        padding: '8px',
        border: '1px solid #ddd',
        borderRadius: '4px',
    },
    filterBtn: {
        padding: '8px 20px',
        backgroundColor: '#007bff',
        color: '#fff',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer',
    },
    loading: {
        textAlign: 'center',
        padding: '40px',
    },
    tableWrapper: {
        backgroundColor: '#fff',
        borderRadius: '8px',
        overflow: 'auto',
    },
    table: {
        width: '100%',
        borderCollapse: 'collapse',
    },
    th: {
        padding: '12px',
        textAlign: 'left',
        borderBottom: '2px solid #ddd',
        backgroundColor: '#f8f9fa',
        cursor: 'pointer',
    },
    td: {
        padding: '12px',
        borderBottom: '1px solid #eee',
    },
    roleBadge: {
        padding: '4px 10px',
        borderRadius: '20px',
        color: '#fff',
        fontSize: '12px',
        textTransform: 'uppercase',
    },
    viewBtn: {
        padding: '4px 12px',
        backgroundColor: '#17a2b8',
        color: '#fff',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer',
        fontSize: '12px',
    },
    noData: {
        textAlign: 'center',
        padding: '40px',
        color: '#999',
    },
    modalOverlay: {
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
    modal: {
        backgroundColor: '#fff',
        padding: '30px',
        borderRadius: '8px',
        maxWidth: '500px',
        width: '90%',
        maxHeight: '80vh',
        overflow: 'auto',
    },
    detailRow: {
        marginBottom: '15px',
        paddingBottom: '10px',
        borderBottom: '1px solid #eee',
    },
    storeInfo: {
        marginTop: '20px',
        padding: '15px',
        backgroundColor: '#f8f9fa',
        borderRadius: '4px',
    },
    closeBtn: {
        marginTop: '20px',
        padding: '10px 20px',
        backgroundColor: '#6c757d',
        color: '#fff',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer',
        width: '100%',
    },
};

export default Users;