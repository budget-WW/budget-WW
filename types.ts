export enum UserRole {
  ADMIN = 'ADMIN',
  STAFF = 'STAFF',
  TEACHER = 'TEACHER'
}

export enum RequestStatus {
  PENDING = 'รออนุมัติ',
  APPROVED = 'อนุมัติ',
  REJECTED = 'ไม่อนุมัติ'
}

export interface User {
  id: string;
  name: string;
  username: string; // Added for real login
  password?: string; // Added for real login (optional because we might hide it in state)
  role: UserRole;
  position: string;
  department: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  minThreshold: number;
  location: string;
}

export interface RequestItem {
  itemId: string;
  itemName: string;
  quantity: number;
  unit: string;
}

export interface Requisition {
  id: string;
  requesterId: string;
  requesterName: string;
  department: string;
  items: RequestItem[];
  reason: string;
  useDate: string;
  status: RequestStatus;
  requestDate: string;
  approverName?: string;
}

export interface AppState {
  currentUser: User | null;
  inventory: InventoryItem[];
  requests: Requisition[];
}

export interface AppContextType extends AppState {
  login: (role: UserRole) => void;
  logout: () => void;
  addRequest: (request: Omit<Requisition, 'id' | 'status' | 'requestDate'>) => void;
  updateRequestStatus: (id: string, status: RequestStatus) => void;
  updateInventory: (items: RequestItem[], isRestock: boolean) => void;
}