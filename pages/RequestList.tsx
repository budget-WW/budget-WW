import React, { useState } from 'react';
import { Requisition, RequestStatus, UserRole, User } from '../types';
import { Check, X, Clock, FileText, ChevronDown, ChevronUp } from 'lucide-react';

interface RequestListProps {
  requests: Requisition[];
  currentUser: User;
  onUpdateStatus: (id: string, status: RequestStatus) => void;
}

const RequestList: React.FC<RequestListProps> = ({ requests, currentUser, onUpdateStatus }) => {
  const [filter, setFilter] = useState<string>('All');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const canApprove = currentUser.role === UserRole.ADMIN || currentUser.role === UserRole.STAFF;

  const filteredRequests = requests.filter(req => {
    if (currentUser.role === UserRole.TEACHER && req.requesterId !== currentUser.id) return false;
    if (filter === 'All') return true;
    return req.status === filter;
  }).sort((a, b) => new Date(b.requestDate).getTime() - new Date(a.requestDate).getTime());

  const getStatusColor = (status: RequestStatus) => {
    switch(status) {
        case RequestStatus.APPROVED: return 'bg-emerald-100 text-emerald-800 border-emerald-200';
        case RequestStatus.REJECTED: return 'bg-red-100 text-red-800 border-red-200';
        default: return 'bg-amber-100 text-amber-800 border-amber-200';
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-800">รายการคำขอเบิกพัสดุ</h1>
        <select 
            className="bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
        >
            <option value="All">สถานะทั้งหมด</option>
            <option value={RequestStatus.PENDING}>รออนุมัติ</option>
            <option value={RequestStatus.APPROVED}>อนุมัติแล้ว</option>
            <option value={RequestStatus.REJECTED}>ไม่อนุมัติ</option>
        </select>
      </div>

      <div className="space-y-4">
        {filteredRequests.length > 0 ? (
            filteredRequests.map((req) => (
                <div key={req.id} className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden transition-all">
                    <div 
                        className="p-4 flex items-center justify-between cursor-pointer hover:bg-slate-50"
                        onClick={() => toggleExpand(req.id)}
                    >
                        <div className="flex items-center space-x-4">
                            <div className={`p-2 rounded-full ${req.status === RequestStatus.PENDING ? 'bg-amber-100 text-amber-600' : req.status === RequestStatus.APPROVED ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'}`}>
                                {req.status === RequestStatus.PENDING ? <Clock size={20} /> : <FileText size={20} />}
                            </div>
                            <div>
                                <h3 className="font-semibold text-slate-800">{req.requesterName}</h3>
                                <p className="text-sm text-slate-500">{req.department} • ขอเบิกเมื่อ {req.requestDate}</p>
                            </div>
                        </div>
                        <div className="flex items-center space-x-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(req.status)}`}>
                                {req.status}
                            </span>
                            {expandedId === req.id ? <ChevronUp size={20} className="text-slate-400" /> : <ChevronDown size={20} className="text-slate-400" />}
                        </div>
                    </div>

                    {expandedId === req.id && (
                        <div className="px-4 pb-4 bg-slate-50 border-t border-slate-100">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 text-sm">
                                <div>
                                    <p className="text-slate-500">เหตุผลความจำเป็น:</p>
                                    <p className="font-medium text-slate-800 mt-1">{req.reason}</p>
                                </div>
                                <div>
                                    <p className="text-slate-500">วันที่ต้องการใช้:</p>
                                    <p className="font-medium text-slate-800 mt-1">{req.useDate}</p>
                                </div>
                            </div>

                            <div className="mt-4">
                                <p className="text-slate-500 text-sm mb-2">รายการพัสดุ:</p>
                                <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                                    <table className="w-full text-sm">
                                        <thead className="bg-slate-100 text-slate-600">
                                            <tr>
                                                <th className="px-4 py-2 text-left">รายการ</th>
                                                <th className="px-4 py-2 text-right">จำนวน</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {req.items.map((item, idx) => (
                                                <tr key={idx} className="border-t border-slate-100">
                                                    <td className="px-4 py-2 text-slate-800">{item.itemName}</td>
                                                    <td className="px-4 py-2 text-right font-medium">{item.quantity} {item.unit}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            {req.status === RequestStatus.PENDING && canApprove && (
                                <div className="mt-6 flex justify-end space-x-3 pt-4 border-t border-slate-200">
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); onUpdateStatus(req.id, RequestStatus.REJECTED); }}
                                        className="flex items-center px-4 py-2 bg-white border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                                    >
                                        <X size={16} className="mr-2" /> ไม่อนุมัติ
                                    </button>
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); onUpdateStatus(req.id, RequestStatus.APPROVED); }}
                                        className="flex items-center px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors shadow-sm"
                                    >
                                        <Check size={16} className="mr-2" /> อนุมัติการเบิก
                                    </button>
                                </div>
                            )}
                            
                            {req.status === RequestStatus.APPROVED && (
                                <div className="mt-4 text-right text-xs text-slate-500">
                                    อนุมัติโดย: {req.approverName || 'เจ้าหน้าที่'}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            ))
        ) : (
            <div className="text-center py-12 bg-white rounded-xl border border-dashed border-slate-300">
                <FileText className="mx-auto h-12 w-12 text-slate-300 mb-3" />
                <h3 className="text-lg font-medium text-slate-900">ไม่มีรายการคำขอ</h3>
                <p className="text-slate-500 text-sm">ยังไม่มีการสร้างคำขอเบิกพัสดุในสถานะนี้</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default RequestList;