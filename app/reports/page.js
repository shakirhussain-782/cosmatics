'use client';

// Import React hooks for state and effects
import { useState, useMemo, Suspense } from 'react';

// Initial mock sales data simulating database records
const initialSales = [
  { id: 's1', product: 'Face Cream', price: 120, quantity: 2, date: '2026-12-01', customer: 'Alice' },
  { id: 's2', product: 'Lipstick', price: 80, quantity: 5, date: '2026-12-02', customer: 'Bob' },
  { id: 's3', product: 'Shampoo', price: 150, quantity: 1, date: '2026-12-02', customer: 'Charlie' },
  { id: 's4', product: 'Lotion', price: 100, quantity: 3, date: '2026-12-03', customer: 'Alice' },
  { id: 's5', product: 'Face Cream', price: 120, quantity: 4, date: '2026-12-04', customer: 'Bob' },
  { id: 's6', product: 'Lipstick', price: 80, quantity: 2, date: '2026-12-05', customer: 'Charlie' },
  { id: 's7', product: 'Shampoo', price: 150, quantity: 3, date: '2026-12-05', customer: 'Alice' },
  { id: 's8', product: 'Lotion', price: 100, quantity: 1, date: '2026-12-06', customer: 'Bob' },
  { id: 's9', product: 'Face Cream', price: 120, quantity: 2, date: '2026-12-07', customer: 'Charlie' },
  { id: 's10', product: 'Lipstick', price: 80, quantity: 6, date: '2026-12-08', customer: 'Alice' },
  { id: 's11', product: 'Shampoo', price: 150, quantity: 2, date: '2026-12-08', customer: 'Bob' },
  { id: 's12', product: 'Lotion', price: 100, quantity: 4, date: '2026-12-09', customer: 'Charlie' },
];

export default function ReportsPage() {
  return (
    // Wrap page in Suspense to avoid prerender errors
    <Suspense fallback={<div>Loading...</div>}>
      <ReportsContent />
    </Suspense>
  );
}

function ReportsContent() {
  // State for filter selection: Today, Week, Month
  const [filter, setFilter] = useState('Month');
  // State for search input value
  const [search, setSearch] = useState('');
  // State for sort order: asc or desc by price
  const [sort, setSort] = useState('asc');
  // State for current pagination page number
  const [currentPage, setCurrentPage] = useState(1);
  // Number of items to show per page
  const itemsPerPage = 5;

  // Filter sales data based on selected time period
  const filteredByTime = useMemo(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    return initialSales.filter(sale => {
      const saleDate = new Date(sale.date);
      if (filter === 'Today') return saleDate.toDateString() === today.toDateString();
      if (filter === 'Week') return saleDate >= weekAgo;
      if (filter === 'Month') return saleDate >= monthAgo;
      return true;
    });
  }, [filter]);

  // Search sales data by product name
  const searchedSales = useMemo(() => {
    if (!search) return filteredByTime;
    return filteredByTime.filter(sale =>
      sale.product.toLowerCase().includes(search.toLowerCase())
    );
  }, [filteredByTime, search]);

  // Sort sales data by price
  const sortedSales = useMemo(() => {
    return [...searchedSales].sort((a, b) => {
      if (sort === 'asc') return a.price - b.price;
      return b.price - a.price;
    });
  }, [searchedSales, sort]);

  // Paginate the sorted sales data
  const totalPages = Math.ceil(sortedSales.length / itemsPerPage);
  const currentSales = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return sortedSales.slice(start, start + itemsPerPage);
  }, [sortedSales, currentPage]);

  // Compute total sales amount from filtered data
  const totalSalesAmount = useMemo(() => {
    return filteredByTime.reduce((sum, sale) => sum + sale.price * sale.quantity, 0);
  }, [filteredByTime]);

  // Compute total number of orders from filtered data
  const totalOrders = useMemo(() => filteredByTime.length, [filteredByTime]);

  // Compute best selling product by total quantity
  const bestSellingProduct = useMemo(() => {
    const productQty = {};
    filteredByTime.forEach(sale => {
      productQty[sale.product] = (productQty[sale.product] || 0) + sale.quantity;
    });
    let best = '';
    let maxQty = 0;
    Object.entries(productQty).forEach(([product, qty]) => {
      if (qty > maxQty) {
        maxQty = qty;
        best = product;
      }
    });
    return best || '-';
  }, [filteredByTime]);

  // Compute weekly sales data for bar chart (last 7 days)
  const weeklySales = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      days.push(d.toDateString());
    }
    const data = days.map(dayStr => {
      const daySales = initialSales.filter(sale => new Date(sale.date).toDateString() === dayStr);
      return daySales.reduce((sum, s) => sum + s.price * s.quantity, 0);
    });
    return { days, data };
  }, []);

  // Compute max value for chart bar scaling
  const maxChartValue = useMemo(() => {
    return Math.max(...weeklySales.data, 1);
  }, [weeklySales.data]);

  // Handle search input change
  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setCurrentPage(1);
  };

  // Handle filter change
  const handleFilterChange = (e) => {
    setFilter(e.target.value);
    setCurrentPage(1);
  };

  // Handle sort change
  const handleSortChange = (e) => {
    setSort(e.target.value);
  };

  // Handle page change for pagination
  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  // Show loading state (kept simple, data is already available)
  const loading = false;

  // Render the reports page
  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8 font-sans">
      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Sales Reports</h1>
        <p className="text-gray-600">Analytics and sales overview</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Total sales card */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Total Sales</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">${totalSalesAmount}</p>
        </div>
        {/* Total orders card */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Total Orders</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{totalOrders}</p>
        </div>
        {/* Best selling product card */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Best Selling Product</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{bestSellingProduct}</p>
        </div>
      </div>

      {/* Filters and search row */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        {/* Filter select */}
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-1">Filter by</label>
          <select
            value={filter}
            onChange={handleFilterChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="Today">Today</option>
            <option value="Week">This Week</option>
            <option value="Month">This Month</option>
          </select>
        </div>
        {/* Search input */}
        <div className="flex-1 md:flex-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Search Product</label>
          <input
            type="text"
            placeholder="Search product name..."
            value={search}
            onChange={handleSearchChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        {/* Sort select */}
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-1">Sort by Price</label>
          <select
            value={sort}
            onChange={handleSortChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="asc">Low to High</option>
            <option value="desc">High to Low</option>
          </select>
        </div>
      </div>

      {/* Weekly sales bar chart */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-8">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Weekly Sales Chart</h2>
        <div className="flex items-end gap-2 h-48">
          {weeklySales.days.map((day, index) => {
            const value = weeklySales.data[index];
            const height = Math.max((value / maxChartValue) * 100, 5);
            const dayLabel = new Date(day).toLocaleDateString(undefined, { weekday: 'short' });
            return (
              <div key={day} className="flex flex-col items-center w-full">
                <div
                  className={`w-full bg-blue-600 rounded-t-sm transition-all duration-300`}
                  style={{ height: `${height}%` }}
                >
                  <span className="text-[10px] text-white mt-1">${value}</span>
                </div>
                <span className="text-xs text-gray-500 mt-1">{dayLabel}</span>
              </div>
            );
          })}
        </div>
        <div className="flex justify-between text-xs text-gray-400 mt-2">
          <span>Min</span>
          <span>Max</span>
        </div>
      </div>

      {/* Top products table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">Top Selling Products</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 text-gray-600 text-sm font-medium border-b border-gray-200">
                <th className="px-6 py-3">Product</th>
                <th className="px-6 py-3">Price</th>
                <th className="px-6 py-3">Quantity Sold</th>
                <th className="px-6 py-3">Total Revenue</th>
                <th className="px-6 py-3">Last Sale Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {currentSales.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                    No products found matching your search.
                  </td>
                </tr>
              ) : (
                currentSales.map(sale => (
                  <tr key={sale.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 text-sm text-gray-900">{sale.product}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">${sale.price}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{sale.quantity}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">${sale.price * sale.quantity}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{sale.date}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination controls */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-600">
                Page {currentPage} of {totalPages}
              </p>
              <div className="flex gap-1">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="px-3 py-1 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed bg-white border border-gray-300 text-gray-700 hover:bg-gray-100"
                >
                  Previous
                </button>
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed bg-white border border-gray-300 text-gray-700 hover:bg-gray-100"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Loading overlay */}
      {loading && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-xl">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-2"></div>
            <p className="text-gray-600 text-sm">Loading reports...</p>
          </div>
        </div>
      )}
    </div>
  );
}
