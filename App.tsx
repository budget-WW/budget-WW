import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import RequestForm from './pages/RequestForm';
import RequestList from './pages/RequestList';
import Reports from './pages/Reports';
import UserManagement from './pages/UserManagement';
import { InventoryItem, Requisition, RequestStatus, User, UserRole } from './types';
import { MOCK_USERS, INITIAL_INVENTORY, INITIAL_REQUESTS } from './mockData';
import { LogIn, School, UserPlus, Lock, User as UserIcon, AlertCircle } from 'lucide-react';

// Keys for LocalStorage
const STORAGE_KEYS = {
  USERS: 'wss_users',
  INVENTORY: 'wss_inventory',
  REQUESTS: 'wss_requests',
  CURRENT_USER: 'wss_current_user' // Optional: to remember login session
};

const App: React.FC = () => {
  // Application State
  const [user, setUser] = useState<User | null>(null);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [view, setView] = useState('dashboard');
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [requests, setRequests] = useState<Requisition[]>([]);

  // Login/Register Form State
  const [isRegistering, setIsRegistering] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [position, setPosition] = useState('');
  const [department, setDepartment] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.TEACHER);
  const [authError, setAuthError] = useState('');

  // --- Initialization & Persistence ---

  // Load data from LocalStorage on Mount
  useEffect(() => {
    const loadData = () => {
      // 1. Users
      const storedUsers = localStorage.getItem(STORAGE_KEYS.USERS);
      if (storedUsers) {
        setAllUsers(JSON.parse(storedUsers));
      } else {
        setAllUsers(MOCK_USERS);
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(MOCK_USERS));
      }

      // 2. Inventory
      const storedInventory = localStorage.getItem(STORAGE_KEYS.INVENTORY);
      if (storedInventory) {
        setInventory(JSON.parse(storedInventory));
      } else {
        setInventory(INITIAL_INVENTORY);
        localStorage.setItem(STORAGE_KEYS.INVENTORY, JSON.stringify(INITIAL_INVENTORY));
      }

      // 3. Requests
      const storedRequests = localStorage.getItem(STORAGE_KEYS.REQUESTS);
      if (storedRequests) {
        setRequests(JSON.parse(storedRequests));
      } else {
        setRequests(INITIAL_REQUESTS);
        localStorage.setItem(STORAGE_KEYS.REQUESTS, JSON.stringify(INITIAL_REQUESTS));
      }
    };

    loadData();
  }, []);

  // Sync Changes to LocalStorage
  const updateInventory = (newInventory: InventoryItem[]) => {
    setInventory(newInventory);
    localStorage.setItem(STORAGE_KEYS.INVENTORY, JSON.stringify(newInventory));
  };

  const updateRequests = (newRequests: Requisition[]) => {
    setRequests(newRequests);
    localStorage.setItem(STORAGE_KEYS.REQUESTS, JSON.stringify(newRequests));
  };

  const updateUsers = (newUsers: User[]) => {
    setAllUsers(newUsers);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(newUsers));
  };

  // --- Authentication Logic ---

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    const foundUser = allUsers.find(u => u.username === username && u.password === password);
    
    if (foundUser) {
      setUser(foundUser);
      setView('dashboard');
      // Reset form
      setUsername('');
      setPassword('');
    } else {
      setAuthError('ชื่อผู้ใช้งานหรือรหัสผ่านไม่ถูกต้อง');
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    if (allUsers.find(u => u.username === username)) {
      setAuthError('ชื่อผู้ใช้งานนี้ถูกใช้ไปแล้ว');
      return;
    }

    const newUser: User = {
      id: `u${Date.now()}`,
      username,
      password,
      name: fullName,
      position,
      department,
      role
    };

    const newUsersList = [...allUsers, newUser];
    updateUsers(newUsersList);
    
    // Auto login
    setUser(newUser);
    setView('dashboard');
    setIsRegistering(false);
    
    // Reset form
    setUsername('');
    setPassword('');
    setFullName('');
    setPosition('');
    setDepartment('');
  };

  const handleLogout = () => {
    setUser(null);
    setView('dashboard');
    setAuthError('');
  };

  // --- Business Logic ---

  // Inventory Management
  const handleAddInventoryItem = (itemData: Omit<InventoryItem, 'id'>) => {
    const newItem: InventoryItem = {
      ...itemData,
      id: `inv${Date.now()}`
    };
    updateInventory([...inventory, newItem]);
  };

  const handleDeleteInventoryItem = (id: string) => {
    // Optional: Check if item is in use in requests could be added here
    const newInventory = inventory.filter(item => item.id !== id);
    updateInventory(newInventory);
  };

  // User Management
  const handleAddUserSystem = (userData: Omit<User, 'id'>) => {
    const newUser: User = {
        ...userData,
        id: `u${Date.now()}`
    };
    updateUsers([...allUsers, newUser]);
  };

  const handleEditUser = (updatedUser: User) => {
    const newUsers = allUsers.map(u => u.id === updatedUser.id ? updatedUser : u);
    updateUsers(newUsers);
    
    // If editing currently logged in user, update session
    if (user && user.id === updatedUser.id) {
        setUser(updatedUser);
    }
  };

  const handleDeleteUser = (id: string) => {
    const newUsers = allUsers.filter(u => u.id !== id);
    updateUsers(newUsers);
  };


  // Request Management
  const handleCreateRequest = (requestData: Omit<Requisition, 'id' | 'status' | 'requestDate'>) => {
    const newRequest: Requisition = {
      ...requestData,
      id: `req${Date.now()}`,
      status: RequestStatus.PENDING,
      requestDate: new Date().toISOString().split('T')[0], // YYYY-MM-DD
    };
    updateRequests([newRequest, ...requests]);
    setView('requests-list');
  };

  const handleUpdateStatus = (id: string, status: RequestStatus) => {
    let errorMessage = '';

    const newRequests = requests.map(req => {
      if (req.id === id) {
        // Approving: Deduct Stock
        if (status === RequestStatus.APPROVED && req.status !== RequestStatus.APPROVED) {
           const newInventory = [...inventory];
           let canApprove = true;

           req.items.forEach(reqItem => {
             const invItemIndex = newInventory.findIndex(i => i.id === reqItem.itemId);
             if (invItemIndex >= 0) {
               if (newInventory[invItemIndex].quantity < reqItem.quantity) {
                 canApprove = false;
               }
             } else {
                 canApprove = false;
             }
           });

           if (!canApprove) {
             errorMessage = 'สินค้าในคลังไม่เพียงพอ ไม่สามารถอนุมัติได้';
             return req;
           }
           
           // Deduct logic
           req.items.forEach(reqItem => {
             const invItemIndex = newInventory.findIndex(i => i.id === reqItem.itemId);
             if (invItemIndex >= 0) {
                newInventory[invItemIndex] = {
                   ...newInventory[invItemIndex],
                   quantity: newInventory[invItemIndex].quantity - reqItem.quantity
                };
             }
           });

           updateInventory(newInventory);
           return { ...req, status, approverName: user?.name };
        }
        
        return { ...req, status, approverName: status === RequestStatus.APPROVED ? user?.name : undefined };
      }
      return req;
    });

    if (errorMessage) {
        alert(errorMessage);
    } else {
        updateRequests(newRequests);
    }
  };

  // --- RENDER: LOGIN SCREEN ---
  if (!user) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 font-sans bg-[url('https://images.unsplash.com/photo-1523050854058-8df90110c9f1?ixlib=rb-1.2.1&auto=format&fit=crop&w=1950&q=80')] bg-cover bg-center">
        <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"></div>
        
        <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md border border-slate-200 relative z-10 animate-fade-in-up">
          <div className="flex flex-col items-center mb-6">
            <div className="bg-emerald-100 p-3 rounded-full mb-3">
               <School size={48} className="text-emerald-600" />
            </div>
            <h1 className="text-2xl font-bold text-slate-800 text-center">ระบบบริหารพัสดุ</h1>
            <p className="text-slate-500 font-medium">โรงเรียนวัดสังเวช</p>
          </div>

          {authError && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm flex items-center">
              <AlertCircle size={16} className="mr-2 flex-shrink-0" />
              {authError}
            </div>
          )}
          
          {!isRegistering ? (
            // Login Form
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">ชื่อผู้ใช้งาน</label>
                <div className="relative">
                  <UserIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={18} />
                  <input 
                    type="text" 
                    required
                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    placeholder="เช่น admin"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">รหัสผ่าน</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={18} />
                  <input 
                    type="password" 
                    required
                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <button 
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-2.5 rounded-lg transition-colors flex justify-center items-center shadow-md"
              >
                <LogIn className="mr-2" size={18} /> เข้าสู่ระบบ
              </button>

              <div className="mt-4 text-center">
                <span className="text-sm text-slate-500">ยังไม่มีบัญชีผู้ใช้? </span>
                <button 
                  type="button" 
                  onClick={() => { setIsRegistering(true); setAuthError(''); }}
                  className="text-sm text-emerald-600 font-semibold hover:underline"
                >
                  ลงทะเบียนใหม่
                </button>
              </div>

              <div className="mt-6 pt-6 border-t border-slate-100">
                <p className="text-xs text-center text-slate-400 mb-2">บัญชีทดสอบระบบ (ไม่ต้องสมัคร)</p>
                <div className="flex flex-wrap justify-center gap-2">
                   <span className="text-xs bg-slate-100 px-2 py-1 rounded text-slate-600">admin / password</span>
                   <span className="text-xs bg-slate-100 px-2 py-1 rounded text-slate-600">teacher / password</span>
                </div>
              </div>
            </form>
          ) : (
            // Register Form
            <form onSubmit={handleRegister} className="space-y-3">
               <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Username</label>
                    <input 
                      type="text" required
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      value={username} onChange={(e) => setUsername(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Password</label>
                    <input 
                      type="password" required
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      value={password} onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
               </div>
               
               <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">ชื่อ-นามสกุล</label>
                  <input 
                    type="text" required
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    placeholder="นายรักดี มีวินัย"
                    value={fullName} onChange={(e) => setFullName(e.target.value)}
                  />
               </div>

               <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">ตำแหน่ง</label>
                    <input 
                      type="text" required
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      placeholder="ครูผู้ช่วย"
                      value={position} onChange={(e) => setPosition(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">สังกัด/ฝ่าย</label>
                    <input 
                      type="text" required
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      placeholder="วิชาการ"
                      value={department} onChange={(e) => setDepartment(e.target.value)}
                    />
                  </div>
               </div>

               <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">สิทธิ์การใช้งาน</label>
                  <select 
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white"
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                  >
                    <option value={UserRole.TEACHER}>ครู / บุคลากร (TEACHER)</option>
                    <option value={UserRole.STAFF}>เจ้าหน้าที่พัสดุ (STAFF)</option>
                    <option value={UserRole.ADMIN}>ผู้ดูแลระบบ / ผู้อำนวยการ (ADMIN)</option>
                  </select>
               </div>

               <button 
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 rounded-lg transition-colors flex justify-center items-center shadow-md mt-2"
              >
                <UserPlus className="mr-2" size={18} /> ยืนยันการสมัคร
              </button>

              <button 
                type="button"
                onClick={() => setIsRegistering(false)}
                className="w-full text-slate-500 text-sm hover:text-slate-800 py-1"
              >
                ย้อนกลับไปหน้าเข้าสู่ระบบ
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  // --- RENDER: MAIN APP ---
  // Calculate pending count for header notification
  const pendingCount = requests.filter(r => r.status === RequestStatus.PENDING).length;

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans text-slate-900">
      <Sidebar 
        currentView={view} 
        setView={setView} 
        currentUserRole={user.role} 
        onLogout={handleLogout}
      />
      
      <div className="flex-1 ml-64 flex flex-col min-h-screen">
        <Header user={user} pendingCount={pendingCount} />
        
        <main className="flex-1 p-8 mt-16 overflow-y-auto">
          {view === 'dashboard' && <Dashboard inventory={inventory} requests={requests} />}
          {view === 'inventory' && (
            <Inventory 
              inventory={inventory} 
              currentUser={user}
              onAddItem={handleAddInventoryItem}
              onDeleteItem={handleDeleteInventoryItem}
            />
          )}
          {view === 'request-form' && <RequestForm currentUser={user} inventory={inventory} onSubmit={handleCreateRequest} />}
          {view === 'requests-list' && <RequestList requests={requests} currentUser={user} onUpdateStatus={handleUpdateStatus} />}
          {view === 'reports' && <Reports requests={requests} inventory={inventory} />}
          {view === 'user-management' && (
             <UserManagement 
                users={allUsers} 
                currentUser={user} 
                onAddUser={handleAddUserSystem} 
                onEditUser={handleEditUser}
                onDeleteUser={handleDeleteUser} 
             />
          )}
        </main>
      </div>
    </div>
  );
};

export default App;