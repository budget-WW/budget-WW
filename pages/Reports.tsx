import React from 'react';
import { Requisition, InventoryItem, RequestStatus } from '../types';
import { Printer } from 'lucide-react';

interface ReportsProps {
  requests: Requisition[];
  inventory: InventoryItem[];
}

const Reports: React.FC<ReportsProps> = ({ requests, inventory }) => {
  const approvedRequests = requests.filter(r => r.status === RequestStatus.APPROVED);

  // Calculate most requested items
  const itemUsage: Record<string, number> = {};
  approvedRequests.forEach(req => {
    req.items.forEach(item => {
      itemUsage[item.itemName] = (itemUsage[item.itemName] || 0) + item.quantity;
    });
  });

  const sortedUsage = Object.entries(itemUsage)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center no-print">
        <h1 className="text-2xl font-bold text-slate-800">รายงานสรุป</h1>
        <button 
          onClick={handlePrint}
          className="flex items-center bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
        >
          <Printer size={18} className="mr-2" /> พิมพ์รายงาน
        </button>
      </div>

      <div className="bg-white p-8 shadow-sm border border-slate-200 print:shadow-none print:border-none print:w-full">
        <div className="text-center mb-8 border-b border-slate-200 pb-4">
            <h2 className="text-2xl font-bold text-slate-900 mb-2">โรงเรียนวัดสังเวช</h2>
            <h3 className="text-lg font-medium text-slate-600">รายงานสรุปการเบิกจ่ายพัสดุ</h3>
            <p className="text-sm text-slate-500 mt-1">ข้อมูล ณ วันที่ {new Date().toLocaleDateString('th-TH')}</p>
        </div>

        <div className="space-y-8">
            <section>
                <h4 className="text-lg font-bold text-slate-800 mb-4 border-l-4 border-blue-500 pl-3">1. สรุปพัสดุที่มีการเบิกสูงสุด 5 อันดับแรก</h4>
                <table className="w-full text-sm text-left border border-slate-300">
                    <thead className="bg-slate-100">
                        <tr>
                            <th className="px-4 py-2 border border-slate-300">อันดับ</th>
                            <th className="px-4 py-2 border border-slate-300">รายการพัสดุ</th>
                            <th className="px-4 py-2 border border-slate-300 text-right">จำนวนรวมที่เบิก</th>
                        </tr>
                    </thead>
                    <tbody>
                        {sortedUsage.length > 0 ? (
                            sortedUsage.map(([name, count], index) => (
                                <tr key={name}>
                                    <td className="px-4 py-2 border border-slate-300 text-center w-16">{index + 1}</td>
                                    <td className="px-4 py-2 border border-slate-300">{name}</td>
                                    <td className="px-4 py-2 border border-slate-300 text-right">{count}</td>
                                </tr>
                            ))
                        ) : (
                            <tr><td colSpan={3} className="px-4 py-2 text-center text-slate-500">ไม่มีข้อมูล</td></tr>
                        )}
                    </tbody>
                </table>
            </section>

            <section>
                <h4 className="text-lg font-bold text-slate-800 mb-4 border-l-4 border-emerald-500 pl-3">2. สรุปรายการเบิกจ่ายล่าสุด</h4>
                <table className="w-full text-sm text-left border border-slate-300">
                    <thead className="bg-slate-100">
                        <tr>
                            <th className="px-4 py-2 border border-slate-300">วันที่</th>
                            <th className="px-4 py-2 border border-slate-300">ผู้เบิก</th>
                            <th className="px-4 py-2 border border-slate-300">หน่วยงาน</th>
                            <th className="px-4 py-2 border border-slate-300">สถานะ</th>
                        </tr>
                    </thead>
                    <tbody>
                         {requests.slice(0, 10).map((req) => (
                             <tr key={req.id}>
                                 <td className="px-4 py-2 border border-slate-300">{req.requestDate}</td>
                                 <td className="px-4 py-2 border border-slate-300">{req.requesterName}</td>
                                 <td className="px-4 py-2 border border-slate-300">{req.department}</td>
                                 <td className="px-4 py-2 border border-slate-300">{req.status}</td>
                             </tr>
                         ))}
                    </tbody>
                </table>
            </section>

            <section className="print-only page-break-before">
                <h4 className="text-lg font-bold text-slate-800 mb-4 border-l-4 border-amber-500 pl-3">3. สถานะคลังพัสดุ (ใกล้หมด)</h4>
                 <table className="w-full text-sm text-left border border-slate-300">
                    <thead className="bg-slate-100">
                        <tr>
                            <th className="px-4 py-2 border border-slate-300">รายการ</th>
                            <th className="px-4 py-2 border border-slate-300 text-right">คงเหลือ</th>
                            <th className="px-4 py-2 border border-slate-300 text-right">จุดสั่งซื้อ</th>
                        </tr>
                    </thead>
                    <tbody>
                        {inventory.filter(i => i.quantity <= i.minThreshold).map(item => (
                            <tr key={item.id}>
                                <td className="px-4 py-2 border border-slate-300">{item.name}</td>
                                <td className="px-4 py-2 border border-slate-300 text-right font-bold text-red-600">{item.quantity} {item.unit}</td>
                                <td className="px-4 py-2 border border-slate-300 text-right">{item.minThreshold}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </section>

            <div className="mt-12 flex justify-between print-only">
                <div className="text-center">
                    <p className="mb-8">ลงชื่อ ....................................................... ผู้จัดทำ</p>
                    <p>(.......................................................)</p>
                    <p>เจ้าหน้าที่พัสดุ</p>
                </div>
                 <div className="text-center">
                    <p className="mb-8">ลงชื่อ ....................................................... ผู้อำนวยการ</p>
                    <p>(.......................................................)</p>
                    <p>ผู้อำนวยการโรงเรียนวัดสังเวช</p>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;