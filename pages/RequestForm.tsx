import React, { useState } from 'react';
import { InventoryItem, User, RequestItem } from '../types';
import { Plus, Trash2, Save, ShoppingCart, Search } from 'lucide-react';

interface RequestFormProps {
  currentUser: User;
  inventory: InventoryItem[];
  onSubmit: (data: any) => void;
}

const RequestForm: React.FC<RequestFormProps> = ({ currentUser, inventory, onSubmit }) => {
  const [reason, setReason] = useState('');
  const [useDate, setUseDate] = useState('');
  const [selectedItems, setSelectedItems] = useState<RequestItem[]>([]);
  
  // Item Selection State
  const [currentItemId, setCurrentItemId] = useState('');
  const [currentQty, setCurrentQty] = useState(1);
  const [itemSearch, setItemSearch] = useState('');

  const filteredInventory = inventory.filter(i => 
    (i.name.toLowerCase().includes(itemSearch.toLowerCase()) || 
     i.id.toLowerCase().includes(itemSearch.toLowerCase())) &&
    i.quantity > 0
  );

  const handleAddItem = () => {
    if (!currentItemId) return;
    
    const inventoryItem = inventory.find(i => i.id === currentItemId);
    if (!inventoryItem) return;

    if (currentQty > inventoryItem.quantity) {
      alert(`จำนวนขอเบิกเกินกว่าที่มีในคลัง (มี ${inventoryItem.quantity} ${inventoryItem.unit})`);
      return;
    }

    const existing = selectedItems.find(i => i.itemId === currentItemId);
    if (existing) {
      setSelectedItems(selectedItems.map(i => 
        i.itemId === currentItemId ? { ...i, quantity: i.quantity + currentQty } : i
      ));
    } else {
      setSelectedItems([
        ...selectedItems,
        {
          itemId: inventoryItem.id,
          itemName: inventoryItem.name,
          quantity: currentQty,
          unit: inventoryItem.unit
        }
      ]);
    }
    
    // Reset selection
    setCurrentItemId('');
    setCurrentQty(1);
    setItemSearch('');
  };

  const handleRemoveItem = (id: string) => {
    setSelectedItems(selectedItems.filter(i => i.itemId !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedItems.length === 0) {
      alert('กรุณาเลือกรายการพัสดุอย่างน้อย 1 รายการ');
      return;
    }
    
    onSubmit({
      requesterId: currentUser.id,
      requesterName: currentUser.name,
      department: currentUser.department,
      items: selectedItems,
      reason,
      useDate
    });

    // Reset Form
    setReason('');
    setUseDate('');
    setSelectedItems([]);
    alert('บันทึกใบเบิกพัสดุเรียบร้อยแล้ว');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-slate-800">แบบฟอร์มขอเบิกพัสดุ</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column: Form Info */}
        <div className="md:col-span-2 space-y-6">
          <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">ชื่อผู้เบิก</label>
                    <input type="text" value={currentUser.name} disabled className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-500" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">หน่วยงาน/กลุ่มสาระ</label>
                    <input type="text" value={currentUser.department} disabled className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-500" />
                </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">เหตุผลความจำเป็น <span className="text-red-500">*</span></label>
              <textarea 
                required
                className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                rows={3}
                placeholder="ระบุเหตุผลในการเบิก..."
                value={reason}
                onChange={e => setReason(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">วันที่ต้องการใช้ <span className="text-red-500">*</span></label>
              <input 
                type="date"
                required
                className="w-full md:w-1/2 border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                value={useDate}
                onChange={e => setUseDate(e.target.value)}
              />
            </div>

            <div className="border-t border-slate-200 pt-4">
                <h3 className="text-lg font-medium text-slate-800 mb-3 flex items-center">
                    <ShoppingCart className="mr-2" size={20} /> รายการเบิก
                </h3>
                
                {selectedItems.length > 0 ? (
                    <div className="space-y-2 mb-4">
                        {selectedItems.map((item, idx) => (
                            <div key={idx} className="flex items-center justify-between bg-slate-50 p-3 rounded-lg border border-slate-200">
                                <div>
                                    <p className="font-medium text-slate-800">{item.itemName}</p>
                                    <p className="text-xs text-slate-500">รหัส: {item.itemId}</p>
                                </div>
                                <div className="flex items-center space-x-4">
                                    <span className="font-bold text-slate-700">{item.quantity} {item.unit}</span>
                                    <button 
                                        type="button"
                                        onClick={() => handleRemoveItem(item.itemId)}
                                        className="text-red-500 hover:text-red-700 p-1"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-6 bg-slate-50 rounded-lg border border-dashed border-slate-300 text-slate-400 mb-4">
                        ยังไม่ได้เลือกรายการพัสดุ
                    </div>
                )}
            </div>

            <div className="pt-4 flex justify-end">
                <button
                    type="submit"
                    className="flex items-center bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 rounded-lg font-medium transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={selectedItems.length === 0}
                >
                    <Save className="mr-2" size={18} />
                    บันทึกใบเบิก
                </button>
            </div>
          </form>
        </div>

        {/* Right Column: Item Selector */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-fit">
            <h3 className="font-semibold text-slate-800 mb-4">เลือกพัสดุ</h3>
            
            <div className="mb-4 relative">
                <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
                <input 
                    type="text" 
                    placeholder="ค้นหาพัสดุ..." 
                    className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    value={itemSearch}
                    onChange={(e) => setItemSearch(e.target.value)}
                />
            </div>

            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
                {filteredInventory.map(item => (
                    <div 
                        key={item.id} 
                        className={`p-3 border rounded-lg cursor-pointer transition-all ${currentItemId === item.id ? 'border-emerald-500 bg-emerald-50 ring-1 ring-emerald-500' : 'border-slate-200 hover:border-emerald-300'}`}
                        onClick={() => setCurrentItemId(item.id)}
                    >
                        <p className="text-sm font-medium text-slate-800 line-clamp-1">{item.name}</p>
                        <div className="flex justify-between items-end mt-1">
                            <span className="text-xs text-slate-500">{item.id}</span>
                            <span className="text-xs font-bold text-slate-600">คงเหลือ: {item.quantity} {item.unit}</span>
                        </div>
                    </div>
                ))}
                {filteredInventory.length === 0 && (
                    <p className="text-center text-sm text-slate-400 py-4">ไม่พบพัสดุ</p>
                )}
            </div>

            {currentItemId && (
                <div className="mt-4 pt-4 border-t border-slate-200">
                    <div className="flex items-center space-x-2 mb-3">
                        <label className="text-sm font-medium text-slate-700">จำนวน:</label>
                        <input 
                            type="number" 
                            min="1" 
                            className="w-20 border border-slate-300 rounded px-2 py-1 text-center"
                            value={currentQty}
                            onChange={(e) => setCurrentQty(parseInt(e.target.value))}
                        />
                         <span className="text-sm text-slate-500">{inventory.find(i => i.id === currentItemId)?.unit}</span>
                    </div>
                    <button 
                        type="button"
                        onClick={handleAddItem}
                        className="w-full flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg text-sm font-medium transition-colors"
                    >
                        <Plus size={16} className="mr-1" /> เพิ่มรายการ
                    </button>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default RequestForm;