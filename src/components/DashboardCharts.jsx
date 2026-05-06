import React, { useState, useEffect, useMemo, useContext } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line
} from 'recharts';
import { getAdminSalesAPI } from '../api/api';
import { ShopContext } from '../context/ShopContext';

// Standardized bucketing function to parse the raw sales array from the MongoDB Order Collection
const processSalesData = (data, timeframe) => {
    let result = [];

    if (timeframe === 'week') {
        const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        result = labels.map(label => ({ name: label, items_sold: 0, Men: 0, Women: 0, Kids: 0 }));
        
        data.forEach(item => {
            const date = new Date(item.date);
            const dayIndex = (date.getDay() + 6) % 7; // Shift so Monday is 0, Sunday is 6
            result[dayIndex].items_sold += item.quantity;
            if (result[dayIndex][item.category] !== undefined) {
                result[dayIndex][item.category] += item.quantity;
            }
        });
    } else if (timeframe === 'month') {
        const labels = ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4'];
        result = labels.map(label => ({ name: label, items_sold: 0, Men: 0, Women: 0, Kids: 0 }));
        
        data.forEach(item => {
            const date = new Date(item.date);
            const dateNum = date.getDate();
            const weekIndex = Math.min(Math.floor((dateNum - 1) / 7), 3); // Max out at index 3 (Wk 4)
            result[weekIndex].items_sold += item.quantity;
            if (result[weekIndex][item.category] !== undefined) {
                result[weekIndex][item.category] += item.quantity;
            }
        });
    } else if (timeframe === 'year') {
        const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        result = labels.map(label => ({ name: label, items_sold: 0, Men: 0, Women: 0, Kids: 0 }));
        
        data.forEach(item => {
            const date = new Date(item.date);
            const monthIndex = date.getMonth();
            result[monthIndex].items_sold += item.quantity;
            if (result[monthIndex][item.category] !== undefined) {
                result[monthIndex][item.category] += item.quantity;
            }
        });
    }

    return result;
};

const DashboardCharts = () => {
  const { token } = useContext(ShopContext);
  const [timeframe, setTimeframe] = useState('week'); // week, month, year
  const [rawSalesData, setRawSalesData] = useState([]);

  // Fetch real sales history for the logged-in admin
  useEffect(() => {
     const fetchAnalytics = async () => {
         if (token) {
             try {
                const response = await getAdminSalesAPI(token);
                if (response.success && response.analytics) {
                    setRawSalesData(response.analytics);
                }
             } catch (error) {
                console.error("Failed to load analytics: ", error);
             }
         }
     }
     fetchAnalytics();
  }, [token]);

  // Transform real sales anytime the toggle changes
  const chartData = useMemo(() => processSalesData(rawSalesData, timeframe), [rawSalesData, timeframe]);

  return (
    <div className="mt-8 mb-8 space-y-8">
      {/* ─── Timeline Toggle ─── */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <h3 className="font-medium text-lg">Sales Analytics (Live Orders)</h3>
        <div className="flex bg-gray-100 rounded-lg p-1 w-full sm:w-auto overflow-x-auto">
          {['week', 'month', 'year'].map((tf) => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              className={`flex-1 sm:flex-none px-4 py-1.5 text-sm rounded-md capitalize transition-all ${
                timeframe === tf
                  ? 'bg-white shadow-sm font-medium text-black'
                  : 'text-gray-500 hover:text-black'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* ─── Bar Chart: Total Items Sold ─── */}
        <div className="border rounded-xl p-6 bg-white shadow-sm">
          <h4 className="text-gray-500 mb-4 font-medium text-sm text-center">Total Items Sold</h4>
          <div className="h-64 sm:h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="name" tick={{ fill: '#6B7280', fontSize: 12 }} axisLine={false} tickLine={false} dy={10} />
                <YAxis tick={{ fill: '#6B7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip 
                  cursor={{ fill: '#F3F4F6' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Bar dataKey="items_sold" name="Total Sold" fill="#111827" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ─── Line Chart: Categories ─── */}
        <div className="border rounded-xl p-6 bg-white shadow-sm">
          <h4 className="text-gray-500 mb-4 font-medium text-sm text-center">Volume By Category</h4>
          <div className="h-64 sm:h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="name" tick={{ fill: '#6B7280', fontSize: 12 }} axisLine={false} tickLine={false} dy={10} />
                <YAxis tick={{ fill: '#6B7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Line type="monotone" dataKey="Men" stroke="#3B82F6" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="Women" stroke="#EC4899" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="Kids" stroke="#10B981" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
};

export default DashboardCharts;
