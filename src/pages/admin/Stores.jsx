import React, { useState, useEffect } from 'react';
import { getAllStoresAdmin } from '../../services/api';
import toast from 'react-hot-toast';

const Stores = () => {
    const [stores, setStores] = useState([]);
    const [filters, setFilters] = useState({
        name: '',
        email: '',
        address: '',
    });
    const [sortConfig, setSortConfig] = useState({
        sortBy: 'name',
        sortOrder: 'ASC',
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        loadStores();
    }, [filters, sortConfig]);

    const loadStores = async () => {
        setLoading(true);
        try {
            const params = { ...filters, ...sortConfig };
            const response = await getAllStoresAdmin(params);
            setStores(response.data);
        } catch (error) {
            toast.error('Failed to load stores');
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

    const applyFilters = () => {
        loadStores();
    };

    const resetFilters = () => {
        setFilters({ name: '', email: '', address: '' });
    };

    return (
        <div>
            <div style={styles.filterSection}>
                <h3>Filter Stores</h3>
                <div style={styles.filterRow}>
                    <input
                        type="text"
                        placeholder="Store Name"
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
                    <button onClick={applyFilters} style={styles.filterBtn}>Apply</button>
                    <button onClick={resetFilters} style={styles.resetBtn}>Reset</button>
                </div>
            </div>

            {loading ? (
                <p style={styles.loading}>Loading stores...</p>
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
                                <th onClick={() => handleSort('rating')} style={styles.th}>
                                    Rating {sortConfig.sortBy === 'rating' && (sortConfig.sortOrder === 'ASC' ? '↑' : '↓')}
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {stores.map((store) => (
                                <tr key={store.id}>
                                    <td style={styles.td}>{store.name}</td>
                                    <td style={styles.td}>{store.email}</td>
                                    <td style={styles.td}>{store.address}</td>
                                    <td style={styles.td}>
                                        {parseFloat(store.rating).toFixed(1)} ★ 
                                        <span style={styles.ratingCount}>({store.rating_count} ratings)</span>
                                    </td>
                                </tr>
                            ))}
                            {stores.length === 0 && (
                                <tr>
                                    <td colSpan="4" style={styles.noData}>No stores found</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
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
    resetBtn: {
        padding: '8px 20px',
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
    ratingCount: {
        fontSize: '12px',
        color: '#666',
        marginLeft: '5px',
    },
    noData: {
        textAlign: 'center',
        padding: '40px',
        color: '#999',
    },
};

export default Stores;