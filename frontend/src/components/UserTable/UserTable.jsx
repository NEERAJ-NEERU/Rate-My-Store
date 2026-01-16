import { useState } from "react";
import "./UserTable.css";

/**
 * UserTable Component
 * Displays users with sorting, pagination, and admin actions
 * 
 * Props:
 * - users: Array of user objects
 * - onDelete: Callback when deleting a user
 * - onEdit: Callback when editing a user
 */
const UserTable = ({ 
  users = [], 
  onDelete = null,
  onEdit = null,
}) => {
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Sort users
  const sortedUsers = [...users].sort((a, b) => {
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
  const totalPages = Math.ceil(sortedUsers.length / itemsPerPage);
  const startIdx = (currentPage - 1) * itemsPerPage;
  const paginatedUsers = sortedUsers.slice(startIdx, startIdx + itemsPerPage);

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
    <div className="user-table-container">
      <table className="table user-table">
        <thead>
          <tr>
            <SortHeader label="Name" column="name" />
            <SortHeader label="Email" column="email" />
            <SortHeader label="Role" column="role" />
            {(onDelete || onEdit) && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {paginatedUsers && paginatedUsers.length > 0 ? (
            paginatedUsers.map((user) => (
              <tr key={user.id} className="user-row">
                <td className="user-name">{user.name}</td>
                <td className="user-email" title={user.email}>{user.email}</td>
                <td className="user-role">
                  <span className={`role-badge role-${user.role}`}>
                    {user.role}
                  </span>
                </td>
                {(onDelete || onEdit) && (
                  <td className="user-actions">
                    <div className="action-buttons">
                      {onEdit && (
                        <button 
                          className="btn btn-sm btn-info"
                          onClick={() => onEdit(user.id)}
                          title="Edit user"
                        >
                          Edit
                        </button>
                      )}
                      {onDelete && (
                        <button 
                          className="btn btn-sm btn-danger"
                          onClick={() => onDelete(user.id)}
                          title="Delete user"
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
              <td colSpan={onDelete || onEdit ? 4 : 3} className="empty-state">
                <div className="empty-message">
                  <p>No users found</p>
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

      {/* Results info */}
      <div className="table-footer">
        <span className="results-info">
          Showing {startIdx + 1} to {Math.min(startIdx + itemsPerPage, sortedUsers.length)} of{' '}
          {sortedUsers.length} result{sortedUsers.length !== 1 ? 's' : ''}
        </span>
      </div>
    </div>
  );
};

export default UserTable;
