import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { Search, UserPlus, Trash2, Shield, User as UserIcon, X, Save } from 'lucide-react';

interface UserManagementProps {
  users: User[];
  currentUser: User;
  onAddUser: (user: Omit<User, 'id'>) => void;
  onDeleteUser: (id: string) => void;
}

const UserManagement: React.FC<UserManagementProps> = ({ users, currentUser, onAddUser, onDeleteUser }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // New User Form State
  const [newUser, setNewUser] = useState({
    username: '',
    password: '',
    name: '',
    position: '',
    department: '',
    role: UserRole.TEACHER
  });

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = (id: string, name: string) => {
    if (id === currentUser.id) {
        alert("ไม่สามารถลบบัญชีของตนเองได้");
        return;
    }
    if (window.confirm(`คุณต้องการลบผู้ใช้ "${name}" ใช่หรือไม่?\nการกระทำนี้ไม่สามารถย้อนกลับได้`)) {
      onDeleteUser(id);
    }
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Simple validation
    if (users.some(u => u.username === newUser.username)) {
        alert('ชื่อผู้ใช้งาน (Username) นี้มีอยู่ในระบบแล้ว');
        return;
    }

    onAddUser(newUser);
    setIsModalOpen(false);
    setNewUser({
        username: '',
        password: '',
        name: '',
        position: '',
        department: '',
        role: UserRole.TEACHER
    });
    alert('เพิ่มผู้ใช้งานเรียบร้อยแล้ว');
  };

  const getRoleBadge = (role: UserRole) => {
    switch(role) {
        case UserRole.ADMIN:
            return <span className="bg-purple-100 text-purple-700 px-2 py-1 rounded-full text-xs font-bold flex items-center w-fit"><Shield size={12} className="mr-1"/> Admin</span>;
        case UserRole.STAFF:
            return <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-xs font-bold w-fit">เจ้าหน้าที่</span>;
        default:
            return <span className="bg-slate-100 text-slate-700 px-2 py-1 rounded-full text-xs font-bold w-fit">ครู/บุคลากร</span>;
    }
  };

  return (
    <div className="space-y-6 relative">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-800">จัดการผู้ใช้งาน</h1>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="ค้นหาชื่อ, username, สังกัด..."
              className="pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 w-full sm:w-64"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center justify-center bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg transition-colors shadow-sm"
          >
              <UserPlus size={18} className="mr-2" /> เพิ่มผู้ใช้งาน
          </button>
        </div>
      </div>

      <div className="bg-white shadow-sm border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-slate-600">
            <thead className="text-xs text-slate-700 uppercase bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">ชื่อผู้ใช้งาน</th>
                <th className="px-6 py-4">ชื่อ-นามสกุล</th>
                <th className="px-6 py-4">ตำแหน่ง</th>
                <th className="px-6 py-4">สังกัด/ฝ่าย</th>
                <th className="px-6 py-4">สิทธิ์การใช้งาน</th>
                <th className="px-6 py-4 text-center">จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length > 0 ? (
                filteredUsers.map((user) => (
                  <tr key={user.id} className="bg-white border-b hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-medium flex items-center">
                        <div className="bg-slate-100 p-1.5 rounded-full mr-3">
                            <UserIcon size={16} className="text-slate-500" />
                        </div>
                        {user.username}
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-900">{user.name}</td>
                    <td className="px-6 py-4">{user.position}</td>
                    <td className="px-6 py-4">{user.department}</td>
                    <td className="px-6 py-4">{getRoleBadge(user.role)}</td>
                    <td className="px-6 py-4 text-center">
                        {user.id !== currentUser.id && (
                            <button 
                                onClick={() => handleDelete(user.id, user.name)}
                                className="text-slate-400 hover:text-red-500 transition-colors p-1 rounded hover:bg-red-50"
                                title="ลบผู้ใช้งาน"
                            >
                                <Trash2 size={18} />
                            </button>
                        )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                    ไม่พบข้อมูลผู้ใช้งาน
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="p-4 border-t border-slate-200 bg-slate-50 text-xs text-slate-500 flex justify-between">
            <span>แสดงทั้งหมด {filteredUsers.length} คน</span>
        </div>
      </div>

      {/* Add User Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden animate-fade-in-up">
                <div className="bg-emerald-600 px-6 py-4 flex justify-between items-center">
                    <h3 className="text-white font-bold text-lg flex items-center">
                        <UserPlus className="mr-2" size={20}/> เพิ่มผู้ใช้งานใหม่
                    </h3>
                    <button onClick={() => setIsModalOpen(false)} className="text-emerald-100 hover:text-white">
                        <X size={24} />
                    </button>
                </div>
                
                <form onSubmit={handleAddSubmit} className="p-6 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Username <span className="text-red-500">*</span></label>
                            <input 
                                type="text" 
                                required
                                className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                                value={newUser.username}
                                onChange={(e) => setNewUser({...newUser, username: e.target.value})}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Password <span className="text-red-500">*</span></label>
                            <input 
                                type="text" 
                                required
                                className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                                value={newUser.password}
                                onChange={(e) => setNewUser({...newUser, password: e.target.value})}
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">ชื่อ-นามสกุล <span className="text-red-500">*</span></label>
                        <input 
                            type="text" 
                            required
                            className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                            placeholder="นายรักดี มีวินัย"
                            value={newUser.name}
                            onChange={(e) => setNewUser({...newUser, name: e.target.value})}
                        />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">ตำแหน่ง</label>
                            <input 
                                type="text" 
                                required
                                className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                                placeholder="ครูผู้ช่วย"
                                value={newUser.position}
                                onChange={(e) => setNewUser({...newUser, position: e.target.value})}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">สังกัด/ฝ่าย</label>
                            <input 
                                type="text" 
                                required
                                className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                                placeholder="วิชาการ"
                                value={newUser.department}
                                onChange={(e) => setNewUser({...newUser, department: e.target.value})}
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">สิทธิ์การใช้งาน <span className="text-red-500">*</span></label>
                        <select 
                            className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white"
                            value={newUser.role}
                            onChange={(e) => setNewUser({...newUser, role: e.target.value as UserRole})}
                        >
                            <option value={UserRole.TEACHER}>ครู / บุคลากร (TEACHER)</option>
                            <option value={UserRole.STAFF}>เจ้าหน้าที่พัสดุ (STAFF)</option>
                            <option value={UserRole.ADMIN}>ผู้ดูแลระบบ (ADMIN)</option>
                        </select>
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

export default UserManagement;