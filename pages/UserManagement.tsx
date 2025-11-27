import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { Search, UserPlus, Trash2, Shield, User as UserIcon, X, Save, Pencil } from 'lucide-react';

interface UserManagementProps {
  users: User[];
  currentUser: User;
  onAddUser: (user: Omit<User, 'id'>) => void;
  onEditUser: (user: User) => void;
  onDeleteUser: (id: string) => void;
}

const UserManagement: React.FC<UserManagementProps> = ({ users, currentUser, onAddUser, onEditUser, onDeleteUser }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  
  // User Form State
  const [formData, setFormData] = useState({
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

  const handleEditClick = (user: User) => {
    setEditingUserId(user.id);
    setFormData({
        username: user.username,
        password: user.password || '', 
        name: user.name,
        position: user.position,
        department: user.department,
        role: user.role
    });
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
      setIsModalOpen(false);
      setEditingUserId(null);
      setFormData({
        username: '',
        password: '',
        name: '',
        position: '',
        department: '',
        role: UserRole.TEACHER
      });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check for duplicate username
    const isDuplicate = users.some(u => 
        u.username === formData.username && u.id !== editingUserId
    );

    if (isDuplicate) {
        alert('ชื่อผู้ใช้งาน (Username) นี้มีอยู่ในระบบแล้ว กรุณาใช้ชื่ออื่น');
        return;
    }

    if (editingUserId) {
        // Edit Mode
        onEditUser({
            id: editingUserId,
            ...formData
        });
        alert('แก้ไขข้อมูลผู้ใช้งานเรียบร้อยแล้ว');
    } else {
        // Add Mode
        onAddUser(formData);
        alert('เพิ่มผู้ใช้งานเรียบร้อยแล้ว');
    }

    handleModalClose();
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
            onClick={() => { setEditingUserId(null); setIsModalOpen(true); }}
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
                        <div className="flex items-center justify-center space-x-2">
                            <button 
                                onClick={() => handleEditClick(user)}
                                className="text-slate-400 hover:text-blue-500 transition-colors p-1 rounded hover:bg-blue-50"
                                title="แก้ไขข้อมูล"
                            >
                                <Pencil size={18} />
                            </button>
                            {user.id !== currentUser.id && (
                                <button 
                                    onClick={() => handleDelete(user.id, user.name)}
                                    className="text-slate-400 hover:text-red-500 transition-colors p-1 rounded hover:bg-red-50"
                                    title="ลบผู้ใช้งาน"
                                >
                                    <Trash2 size={18} />
                                </button>
                            )}
                        </div>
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

      {/* Add/Edit User Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden animate-fade-in-up">
                <div className={`${editingUserId ? 'bg-blue-600' : 'bg-emerald-600'} px-6 py-4 flex justify-between items-center`}>
                    <h3 className="text-white font-bold text-lg flex items-center">
                        {editingUserId ? <Pencil className="mr-2" size={20}/> : <UserPlus className="mr-2" size={20}/>}
                        {editingUserId ? 'แก้ไขข้อมูลผู้ใช้งาน' : 'เพิ่มผู้ใช้งานใหม่'}
                    </h3>
                    <button onClick={handleModalClose} className="text-white/80 hover:text-white">
                        <X size={24} />
                    </button>
                </div>
                
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Username <span className="text-red-500">*</span></label>
                            <input 
                                type="text" 
                                required
                                className={`w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:outline-none ${editingUserId ? 'bg-slate-100' : ''}`}
                                value={formData.username}
                                onChange={(e) => setFormData({...formData, username: e.target.value})}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Password <span className="text-red-500">*</span></label>
                            <input 
                                type="text" 
                                required
                                className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                                value={formData.password}
                                onChange={(e) => setFormData({...formData, password: e.target.value})}
                            />
                        </div>
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">ชื่อ-นามสกุล <span className="text-red-500">*</span></label>
                        <input 
                            type="text" 
                            required
                            className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                            value={formData.name}
                            onChange={(e) => setFormData({...formData, name: e.target.value})}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">ตำแหน่ง</label>
                            <input 
                                type="text" 
                                required
                                className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                                value={formData.position}
                                onChange={(e) => setFormData({...formData, position: e.target.value})}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">สังกัด/ฝ่าย</label>
                            <input 
                                type="text" 
                                required
                                className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                                value={formData.department}
                                onChange={(e) => setFormData({...formData, department: e.target.value})}
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">สิทธิ์การใช้งาน</label>
                        <select 
                            className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white"
                            value={formData.role}
                            onChange={(e) => setFormData({...formData, role: e.target.value as UserRole})}
                        >
                            <option value={UserRole.TEACHER}>ครู / บุคลากร (TEACHER)</option>
                            <option value={UserRole.STAFF}>เจ้าหน้าที่พัสดุ (STAFF)</option>
                            <option value={UserRole.ADMIN}>ผู้ดูแลระบบ (ADMIN)</option>
                        </select>
                    </div>

                    <div className="pt-4 flex justify-end space-x-3 border-t border-slate-100 mt-4">
                        <button 
                            type="button"
                            onClick={handleModalClose}
                            className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                        >
                            ยกเลิก
                        </button>
                        <button 
                            type="submit"
                            className={`px-6 py-2 text-white rounded-lg transition-colors shadow-sm flex items-center ${editingUserId ? 'bg-blue-600 hover:bg-blue-700' : 'bg-emerald-600 hover:bg-emerald-700'}`}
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