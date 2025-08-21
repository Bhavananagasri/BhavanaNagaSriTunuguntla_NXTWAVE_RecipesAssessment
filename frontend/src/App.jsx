import React, { useCallback, useEffect, useState } from 'react';
import StarRating from './components/StarRating.jsx';
import Drawer from './components/Drawer.jsx';
import './App.css'; // Import the new stylesheet

const API_BASE = 'http://localhost:8000';
const comparatorOptions = ['<=', '>=', '=', '<', '>'];

const initialFiltersState = {
  title: '',
  cuisine: '',
  ratingCmp: '>=',
  ratingVal: '',
  totalCmp: '<=',
  totalVal: '',
  calCmp: '<=',
  calVal: '',
};

export default function App() {
  const [rows, setRows] = useState([]);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(15);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(null);
  const [cuisineOptions, setCuisineOptions] = useState([]);
  const [filters, setFilters] = useState(initialFiltersState);
  const [activeFilters, setActiveFilters] = useState({});

  // When the user clicks "Apply Filters", we update the activeFilters
  const applyFilters = () => {
    setPage(1); // Reset to page 1 for a new search
    setActiveFilters(filters); // Trigger the data loading useEffect
  };

  // When the user clicks "Clear", we reset all filter states
  const clearFilters = () => {
    setFilters(initialFiltersState);
    setActiveFilters({});
    setPage(1);
  };

  // This is our single source of truth for loading data.
  useEffect(() => {
    // Fetch the unique list of cuisines for the dropdown filter
    const fetchCuisines = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/cuisines`);
        const data = await res.json();
        setCuisineOptions(data);
      } catch (e) {
        console.error("Failed to fetch cuisines", e);
      }
    };

    fetchCuisines();
  }, []); // Run only once when the component mounts

  // This effect handles loading recipe data whenever page, limit, or activeFilters change.
  useEffect(() => {
    const loadRecipes = async () => {
      setLoading(true);
      try {
        const hasActiveFilters = Object.values(activeFilters).some(val => val !== '' && val != null);
        const params = new URLSearchParams();
        params.set('page', String(page));
        params.set('limit', String(limit));

        let url = `${API_BASE}/api/recipes`;

        if (hasActiveFilters) {
          url = `${API_BASE}/api/recipes/search`;
          if (activeFilters.title) params.set('title', activeFilters.title);
          if (activeFilters.cuisine) params.set('cuisine', activeFilters.cuisine);
          if (activeFilters.ratingVal) params.set('rating', `${activeFilters.ratingCmp}${activeFilters.ratingVal}`);
          if (activeFilters.totalVal) params.set('total_time', `${activeFilters.totalCmp}${activeFilters.totalVal}`);
          if (activeFilters.calVal) params.set('calories', `${activeFilters.calCmp}${activeFilters.calVal}`);
        }
        
        const fullUrl = `${url}?${params.toString()}`;
        const res = await fetch(fullUrl);
        const json = await res.json();
        
        setRows(json.data || []);
        setTotal(json.total || 0);
      } catch (e) {
        console.error("Failed to load data:", e);
        setRows([]);
        setTotal(0);
      } finally {
        setLoading(false);
      }
    };

    loadRecipes();
  }, [page, limit, activeFilters]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  const handleLimitChange = useCallback((e) => {
    setLimit(Number(e.target.value));
    setPage(1);
  }, []);

  return (
    <div className="container">
      <header>
        <h1>Recipe Finder</h1>
      </header>

      <div className="filters-card">
        <div className="toolbar">
          <input
            type="text"
            placeholder="Title contains..."
            value={filters.title}
            onChange={(e) => setFilters((f) => ({ ...f, title: e.target.value }))}
          />
          <select value={filters.cuisine} onChange={(e) => setFilters((f) => ({ ...f, cuisine: e.target.value }))}>
            <option value="">All Cuisines</option>
            {cuisineOptions.map((cuisine) => (
              <option key={cuisine} value={cuisine}>{cuisine}</option>
            ))}
          </select>
        </div>
        <div className="toolbar">
          <div className="filter-group">
            <span>Rating</span>
            <select value={filters.ratingCmp} onChange={(e) => setFilters((f) => ({ ...f, ratingCmp: e.target.value }))}>
              {comparatorOptions.map((c) => (<option key={c} value={c}>{c}</option>))}
            </select>
            <input
              type="number"
              placeholder="e.g. 4.5"
              value={filters.ratingVal}
              onChange={(e) => setFilters((f) => ({ ...f, ratingVal: e.target.value }))}
            />
          </div>
          <div className="filter-group">
            <span>Total Time (min)</span>
            <select value={filters.totalCmp} onChange={(e) => setFilters((f) => ({ ...f, totalCmp: e.target.value }))}>
              {comparatorOptions.map((c) => (<option key={c} value={c}>{c}</option>))}
            </select>
            <input
              type="number"
              placeholder="e.g. 60"
              value={filters.totalVal}
              onChange={(e) => setFilters((f) => ({ ...f, totalVal: e.target.value }))}
            />
          </div>
          <div className="filter-group">
            <span>Calories</span>
            <select value={filters.calCmp} onChange={(e) => setFilters((f) => ({ ...f, calCmp: e.target.value }))}>
              {comparatorOptions.map((c) => (<option key={c} value={c}>{c}</option>))}
            </select>
            <input
              type="number"
              placeholder="e.g. 400"
              value={filters.calVal}
              onChange={(e) => setFilters((f) => ({ ...f, calVal: e.target.value }))}
            />
          </div>
        </div>
        <div className="toolbar actions">
          <button onClick={clearFilters} className="secondary">Clear Filters</button>
          <button onClick={applyFilters}>Apply Filters</button>
        </div>
      </div>

      <div className="pagination-toolbar">
        <div className="rows-per-page">
          <span>Rows per page:</span>
          <select value={limit} onChange={handleLimitChange}>
            {[15, 20, 30, 40, 50].map((n) => (<option key={n} value={n}>{n}</option>))}
          </select>
        </div>
        <div className="page-info">
          <span>Page {page} of {totalPages}</span>
          <div className="page-buttons">
            <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Prev</button>
            <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</button>
          </div>
        </div>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th style={{ width: '40%' }}>Title</th>
              <th style={{ width: '25%' }}>Cuisine</th>
              <th style={{ width: '15%' }}>Rating</th>
              <th style={{ width: '10%' }}>Time</th>
              <th style={{ width: '10%' }}>Serves</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="5" className="empty-cell">Loading recipes…</td></tr>
            ) : rows.length === 0 ? (
              <tr><td colSpan="5" className="empty-cell">No recipes found. Try adjusting your filters.</td></tr>
            ) : (
              rows.map((r) => (
                <tr key={r.id} onClick={() => setSelected(r)} title={`View details for ${r.title}`}>
                  <td className="truncate" data-cell="Title">{r.title}</td>
                  <td className="truncate" data-cell="Cuisine">{r.cuisine || 'N/A'}</td>
                  <td data-cell="Rating"><StarRating value={r.rating} /></td>
                  <td data-cell="Time">{r.total_time != null ? `${r.total_time} min` : 'N/A'}</td>
                  <td data-cell="Serves">{r.serves || 'N/A'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {selected && <Drawer recipe={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}