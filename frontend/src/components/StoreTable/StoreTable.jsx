import React, { useState } from 'react';
import RatingStars from "../RatingStars/RatingStars.jsx";
import "./StoreTable.css";

/**
 * StoreTable Component
 * Displays stores with sorting, pagination, and interactive features
 * 
 * Props:
 * - stores: Array of store objects
 * - onRateStore: Callback when rating a store
 * - isAdmin: Show admin-specific actions
 * - isOwner: Show owner-specific actions
 */
const StoreTable = ({ 
  stores = [], 
  onRateStore = null,
  isAdmin = false,
  isOwner = false,
  onDelete = null,
  onEdit = null,
}) => {
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Sort stores
  const sortedStores = [...stores].sort((a, b) => {
    let aValue = a[sortBy];
    let bValue = b[sortBy];

    // Handle null/undefined values
    if (aValue == null) aValue = '';
    if (bValue == null) bValue = '';

    // Sort logic
    if (typeof aValue === 'string') {
      aValue = aValue.toLowerCase();
      bValue = bValue.toLowerCase();
    }

    if (sortOrder === 'asc') {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });

  // Paginate
  const totalPages = Math.ceil(sortedStores.length / itemsPerPage);
  const startIdx = (currentPage - 1) * itemsPerPage;
  const paginatedStores = sortedStores.slice(startIdx, startIdx + itemsPerPage);

  const handleSort = (column) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('asc');
    }
    setCurrentPage(1);
  };

  const SortHeader = ({ label, column }) => (
    <th 
      onClick={() => handleSort(column)}
      className={`sortable ${sortBy === column ? `sorted-${sortOrder}` : ''}`}
      title={`Click to sort by ${label}`}
    >
      {label}
      {sortBy === column && (
        <span className="sort-indicator">
          {sortOrder === 'asc' ? ' ▲' : ' ▼'}
        </span>
      )}
    </th>
  );

  return (
    <div className="store-table-container">
      <table className="table store-table">
        <thead>
          <tr>
            <SortHeader label="Store Name" column="name" />
            <SortHeader label="Address" column="address" />
            <SortHeader label="Avg Rating" column="average_rating" />
            <SortHeader label="Total Ratings" column="total_ratings" />
            {(isAdmin || isOwner || onRateStore) && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {paginatedStores && paginatedStores.length > 0 ? (
            paginatedStores.map((store) => (
              <tr key={store.id} className="store-row">
                <td className="store-name">{store.name}</td>
                <td className="store-address" title={store.address}>
                  {store.address || "N/A"}
                </td>
                <td className="store-rating">
                  <RatingStars 
                    rating={parseFloat(store.average_rating) || 0}
                    readonly
                    size="small"
                  />
                </td>
                <td className="store-count">
                  <span className="badge">{store.total_ratings || 0}</span>
                </td>
                {(isAdmin || isOwner || onRateStore) && (
                  <td className="store-actions">
                    <div className="action-buttons">
                      {onRateStore && (
                        <button 
                          className="btn btn-sm btn-primary"
                          onClick={() => onRateStore(store.id)}
                          title="Rate this store"
                        >
                          Rate
                        </button>
                      )}
                      {onEdit && (
                        <button 
                          className="btn btn-sm btn-info"
                          onClick={() => onEdit(store.id)}
                          title="Edit store"
                        >
                          Edit
                        </button>
                      )}
                      {onDelete && isAdmin && (
                        <button 
                          className="btn btn-sm btn-danger"
                          onClick={() => onDelete(store.id)}
                          title="Delete store"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={isAdmin || isOwner || onRateStore ? 5 : 4} className="empty-state">
                <div className="empty-message">
                  <p>No stores found</p>
                  <p className="text-muted">Try adjusting your search or filters</p>
                </div>
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="pagination">
          <button
            className="pagination-btn"
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
          >
            Previous
          </button>

          <div className="pagination-info">
            Page <span className="page-number">{currentPage}</span> of{' '}
            <span className="page-number">{totalPages}</span>
          </div>

          <button
            className="pagination-btn"
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default StoreTable;
