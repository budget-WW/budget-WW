import React, { useState } from 'react';
import { InventoryItem, User, UserRole } from '../types';
import { Search, Filter, AlertCircle, Plus, Trash2, X, Save } from 'lucide-react';

interface InventoryProps {
  inventory: InventoryItem[];
  currentUser?: User; // Make optional initially or ensure passed
  onAddItem?: (item: Omit<InventoryItem, 'id'>) => void;
  onDeleteItem?: (id: string) => void;
}

const Inventory: React.FC<InventoryProps> = ({ inventory, currentUser, onAddItem, onDeleteItem }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newItem, setNewItem] = useState({
    name: '',
    category: 'วัสดุสำนักงาน',
    quantity: 0,
    unit: '',
    minThreshold: 5,
    location: ''
  });

  const categories = ['All', ...Array.from(new Set(inventory.map(i => i.category)))];
  const canManage = currentUser?.role === UserRole.ADMIN || currentUser?.role === UserRole.STAFF;

  const filteredInventory = inventory.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || item.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`คุณต้องการลบรายการ "${name}" ใช่หรือไม่?`)) {
      if (onDeleteItem) onDeleteItem(id);
    }
  };

  const handleAddItemSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onAddItem) {
        onAddItem(newItem);
        setIsModalOpen(false);
        setNewItem({
            name: '',
            category: 'วัสดุสำนักงาน',
            quantity: 0,
            unit: '',
            minThreshold: 5,
            location: ''
        });
        alert('เพิ่มรายการพัสดุเรียบร้อยแล้ว');
    }
  };

  return (
    <div className="space-y-6 relative">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-800">คลังพัสดุ</h1>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="ค้นหาชื่อ หรือ รหัสพัสดุ..."
              className="pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 w-full sm:w-64"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={18} />
            <select
              className="pl-10 pr-8 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 appearance-none bg-white w-full sm:w-48"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat === 'All' ? 'ทุกหมวดหมู่' : cat}</option>
              ))}
            </select>
          </div>
          {canManage && (
              <button 
                onClick={() => setIsModalOpen(true)}
                className="flex items-center justify-center bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg transition-colors shadow-sm"
              >
                  <Plus size={18} className="mr-2" /> เพิ่มพัสดุ
              </button>
          )}
        </div>
      </div>

      <div className="bg-white shadow-sm border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-slate-600">
            <thead className="text-xs text-slate-700 uppercase bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">รหัส</th>
                <th className="px-6 py-4">ชื่อพัสดุ</th>
                <th className="px-6 py-4">หมวดหมู่</th>
                <th className="px-6 py-4 text-center">คงเหลือ</th>
                <th className="px-6 py-4 text-center">หน่วยนับ</th>
                <th className="px-6 py-4">สถานะ</th>
                <th className="px-6 py-4">สถานที่เก็บ</th>
                {canManage && <th className="px-6 py-4 text-center">จัดการ</th>}
              </tr>
            </thead>
            <tbody>
              {filteredInventory.length > 0 ? (
                filteredInventory.map((item) => (
                  <tr key={item.id} className="bg-white border-b hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-medium">{item.id}</td>
                    <td className="px-6 py-4 font-medium text-slate-900">{item.name}</td>
                    <td className="px-6 py-4">
                        <span className="bg-slate-100 text-slate-600 py-1 px-3 rounded-full text-xs">
                            {item.category}
                        </span>
                    </td>
                    <td className="px-6 py-4 text-center font-bold">{item.quantity}</td>
                    <td className="px-6 py-4 text-center">{item.unit}</td>
                    <td className="px-6 py-4">
                      {item.quantity === 0 ? (
                        <span className="flex items-center text-red-600 text-xs font-bold">
                          <AlertCircle size={14} className="mr-1" /> หมด
                        </span>
                      ) : item.quantity <= item.minThreshold ? (
                        <span className="flex items-center text-amber-500 text-xs font-bold">
                          <AlertCircle size={14} className="mr-1" /> ใกล้หมด
                        </span>
                      ) : (
                        <span className="text-emerald-600 text-xs font-bold">ปกติ</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-slate-500">{item.location}</td>
                    {canManage && (
                        <td className="px-6 py-4 text-center">
                            <button 
                                onClick={() => handleDelete(item.id, item.name)}
                                className="text-slate-400 hover:text-red-500 transition-colors p-1 rounded hover:bg-red-50"
                                title="ลบรายการ"
                            >
                                <Trash2 size={18} />
                            </button>
                        </td>
                    )}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={canManage ? 8 : 7} className="px-6 py-8 text-center text-slate-500">
                    ไม่พบข้อมูลพัสดุ
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="p-4 border-t border-slate-200 bg-slate-50 text-xs text-slate-500 flex justify-between">
            <span>แสดงทั้งหมด {filteredInventory.length} รายการ</span>
            <span>ข้อมูลล่าสุด ณ เวลาปัจจุบัน</span>
        </div>
      </div>

      {/* Add Item Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden animate-fade-in-up">
                <div className="bg-emerald-600 px-6 py-4 flex justify-between items-center">
                    <h3 className="text-white font-bold text-lg flex items-center">
                        <Plus className="mr-2" size={20}/> เพิ่มรายการพัสดุใหม่
                    </h3>
                    <button onClick={() => setIsModalOpen(false)} className="text-emerald-100 hover:text-white">
                        <X size={24} />
                    </button>
                </div>
                
                <form onSubmit={handleAddItemSubmit} className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">ชื่อพัสดุ <span className="text-red-500">*</span></label>
                        <input 
                            type="text" 
                            required
                            className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                            placeholder="ระบุชื่อพัสดุ"
                            value={newItem.name}
                            onChange={(e) => setNewItem({...newItem, name: e.target.value})}
                        />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">หมวดหมู่</label>
                            <input 
                                type="text"
                                list="category-options" 
                                required
                                className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                                value={newItem.category}
                                onChange={(e) => setNewItem({...newItem, category: e.target.value})}
                            />
                            <datalist id="category-options">
                                {categories.filter(c => c !== 'All').map(c => <option key={c} value={c} />)}
                                <option value="วัสดุสำนักงาน" />
                                <option value="วัสดุทำความสะอาด" />
                                <option value="อุปกรณ์คอมพิวเตอร์" />
                                <option value="เครื่องเขียน" />
                            </datalist>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">สถานที่เก็บ</label>
                            <input 
                                type="text" 
                                className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                                placeholder="เช่น A-01"
                                value={newItem.location}
                                onChange={(e) => setNewItem({...newItem, location: e.target.value})}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">จำนวนเริ่ม <span className="text-red-500">*</span></label>
                            <input 
                                type="number" 
                                min="0"
                                required
                                className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                                value={newItem.quantity}
                                onChange={(e) => setNewItem({...newItem, quantity: parseInt(e.target.value) || 0})}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">หน่วยนับ <span className="text-red-500">*</span></label>
                            <input 
                                type="text" 
                                required
                                className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                                placeholder="เช่น ชิ้น"
                                value={newItem.unit}
                                onChange={(e) => setNewItem({...newItem, unit: e.target.value})}
                            />
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1" title="แจ้งเตือนเมื่อต่ำกว่าจำนวนนี้">จุดสั่งซื้อ (Min)</label>
                            <input 
                                type="number" 
                                min="0"
                                className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                                value={newItem.minThreshold}
                                onChange={(e) => setNewItem({...newItem, minThreshold: parseInt(e.target.value) || 0})}
                            />
                        </div>
                    </div>

                    <div className="pt-4 flex justify-end space-x-3 border-t border-slate-100 mt-4">
                        <button 
                            type="button"
                            onClick={() => setIsModalOpen(false)}
                            className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                        >
                            ยกเลิก
                        </button>
                        <button 
                            type="submit"
                            className="px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors shadow-sm flex items-center"
                        >
                            <Save size={18} className="mr-2" /> บันทึก
                        </button>
                    </div>
                </form>
            </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;