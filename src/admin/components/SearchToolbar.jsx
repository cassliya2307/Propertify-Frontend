import styles from './SearchToolbar.module.css';

function SearchToolbar({ filters, onFilterChange, onReset, totalResults, filteredCount }) {
  const hasActiveFilters =
    filters.search || filters.role || filters.status || filters.verified || filters.dateRange;

  return (
    <div className={styles.toolbar}>
      <div className={styles.row}>
        {/* Search */}
        <div className={styles.searchWrapper}>
          <svg className={styles.searchIcon} viewBox="0 0 24 24" width="16" height="16"
            fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"/>
            <path d="m21 21-4.35-4.35"/>
          </svg>
          <input
            type="search"
            className={styles.searchInput}
            placeholder="Search by name, email, or phone..."
            value={filters.search}
            onChange={e => onFilterChange('search', e.target.value)}
          />
          {filters.search && (
            <button className={styles.clearSearch} onClick={() => onFilterChange('search', '')}
              aria-label="Clear search">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M18 6L6 18M6 6l12 12"/>
              </svg>
            </button>
          )}
        </div>

        {/* Filters row */}
        <div className={styles.filters}>
          <select
            className={styles.select}
            value={filters.role}
            onChange={e => onFilterChange('role', e.target.value)}
          >
            <option value="">All Roles</option>
            <option value="admin">Admin</option>
            <option value="officer">Officer</option>
            <option value="customer">Customer</option>
          </select>

          <select
            className={styles.select}
            value={filters.status}
            onChange={e => onFilterChange('status', e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="suspended">Suspended</option>
          </select>

          <select
            className={styles.select}
            value={filters.verified}
            onChange={e => onFilterChange('verified', e.target.value)}
          >
            <option value="">All Verification</option>
            <option value="true">Verified</option>
            <option value="false">Unverified</option>
          </select>

          <select
            className={styles.select}
            value={filters.dateRange}
            onChange={e => onFilterChange('dateRange', e.target.value)}
          >
            <option value="">All Time</option>
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
            <option value="365">Last year</option>
          </select>

          {hasActiveFilters && (
            <button className={styles.resetBtn} onClick={onReset}>
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
                <path d="M3 3v5h5"/>
              </svg>
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Results count */}
      <div className={styles.meta}>
        <span className={styles.count}>
          Showing <strong>{filteredCount}</strong> of <strong>{totalResults}</strong> users
          {hasActiveFilters && ' (filtered)'}
        </span>
      </div>
    </div>
  );
}

export default SearchToolbar;
