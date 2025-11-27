import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { InventoryItem, Requisition, RequestStatus } from '../types';
import { AlertTriangle, Package, CheckCircle, Clock } from 'lucide-react';

interface DashboardProps {
  inventory: InventoryItem[];
  requests: Requisition[];
}

const Dashboard: React.FC<DashboardProps> = ({ inventory, requests }) => {
  // Stats Calculation
  const lowStockItems = inventory.filter(i => i.quantity <= i.minThreshold);
  const pendingRequests = requests.filter(r => r.status === RequestStatus.PENDING);
  const approvedRequests = requests.filter(r => r.status === RequestStatus.APPROVED);

  // Chart Data
  const categoryData = inventory.reduce((acc, item) => {
    const existing = acc.find(x => x.name === item.category);
    if (existing) {
      existing.count += item.quantity;
    } else {
      acc.push({ name: item.category, count: item.quantity });
    }
    return acc;
  }, [] as { name: string; count: number }[]);

  const statusData = [
    { name: 'รออนุมัติ', value: pendingRequests.length, color: '#f59e0b' },
    { name: 'อนุมัติแล้ว', value: approvedRequests.length, color: '#10b981' },
    { name: 'ไม่อนุมัติ', value: requests.filter(r => r.status === RequestStatus.REJECTED).length, color: '#ef4444' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-slate-800">ภาพรวมระบบ (Dashboard)</h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500 mb-1">พัสดุทั้งหมด</p>
            <h3 className="text-2xl font-bold text-slate-800">{inventory.length} รายการ</h3>
          </div>
          <div className="p-3 bg-blue-100 rounded-full text-blue-600">
            <Package size={24} />
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500 mb-1">พัสดุใกล้หมด</p>
            <h3 className="text-2xl font-bold text-amber-600">{lowStockItems.length} รายการ</h3>
          </div>
          <div className="p-3 bg-amber-100 rounded-full text-amber-600">
            <AlertTriangle size={24} />
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500 mb-1">คำขอรอดำเนินการ</p>
            <h3 className="text-2xl font-bold text-slate-800">{pendingRequests.length} รายการ</h3>
          </div>
          <div className="p-3 bg-yellow-100 rounded-full text-yellow-600">
            <Clock size={24} />
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500 mb-1">อนุมัติเดือนนี้</p>
            <h3 className="text-2xl font-bold text-emerald-600">{approvedRequests.length} รายการ</h3>
          </div>
          <div className="p-3 bg-emerald-100 rounded-full text-emerald-600">
            <CheckCircle size={24} />
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Inventory Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">ปริมาณพัสดุแยกตามหมวดหมู่</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6" name="จำนวนคงเหลือ" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Request Status Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">สถานะการเบิกพัสดุ</h3>
          <div className="h-80 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Low Stock Alert Table */}
      {lowStockItems.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-amber-50 flex items-center">
             <AlertTriangle className="text-amber-500 mr-2" size={20} />
             <h3 className="font-semibold text-amber-800">แจ้งเตือนพัสดุใกล้หมด/หมด</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-500 uppercase bg-slate-50">
                <tr>
                  <th className="px-6 py-3">รหัสพัสดุ</th>
                  <th className="px-6 py-3">รายการ</th>
                  <th className="px-6 py-3">หมวดหมู่</th>
                  <th className="px-6 py-3">คงเหลือ</th>
                  <th className="px-6 py-3">จุดสั่งซื้อ (Min)</th>
                  <th className="px-6 py-3">สถานที่เก็บ</th>
                </tr>
              </thead>
              <tbody>
                {lowStockItems.map((item) => (
                  <tr key={item.id} className="bg-white border-b hover:bg-slate-50">
                    <td className="px-6 py-4 font-medium text-slate-900">{item.id}</td>
                    <td className="px-6 py-4">{item.name}</td>
                    <td className="px-6 py-4">{item.category}</td>
                    <td className="px-6 py-4 font-bold text-red-600">{item.quantity} {item.unit}</td>
                    <td className="px-6 py-4">{item.minThreshold}</td>
                    <td className="px-6 py-4">{item.location}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;