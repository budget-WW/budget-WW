import { InventoryItem, Requisition, RequestStatus, User, UserRole } from './types';

export const MOCK_USERS: User[] = [
  { id: 'u1', username: 'admin', password: 'password', name: 'สมชาย รักเรียน', role: UserRole.ADMIN, position: 'หัวหน้างานพัสดุ', department: 'สำนักงาน' },
  { id: 'u2', username: 'teacher', password: 'password', name: 'วิไลวรรณ ใจดี', role: UserRole.TEACHER, position: 'ครูชำนาญการ', department: 'กลุ่มสาระวิทยาศาสตร์' },
  { id: 'u3', username: 'staff', password: 'password', name: 'ประดิษฐ์ คิดค้น', role: UserRole.STAFF, position: 'เจ้าหน้าที่ธุรการ', department: 'ธุรการ' },
];

export const INITIAL_INVENTORY: InventoryItem[] = [
  { id: 'inv1', name: 'กระดาษ A4 80แกรม (Double A)', category: 'เครื่องเขียน', quantity: 120, unit: 'รีม', minThreshold: 20, location: 'A-01' },
  { id: 'inv2', name: 'ปากกาไวท์บอร์ด (น้ำเงิน)', category: 'เครื่องเขียน', quantity: 50, unit: 'ด้าม', minThreshold: 10, location: 'A-02' },
  { id: 'inv3', name: 'ปากกาไวท์บอร์ด (แดง)', category: 'เครื่องเขียน', quantity: 8, unit: 'ด้าม', minThreshold: 10, location: 'A-02' },
  { id: 'inv4', name: 'น้ำยาถูพื้น 3.8 ลิตร', category: 'วัสดุทำความสะอาด', quantity: 15, unit: 'แกลลอน', minThreshold: 5, location: 'B-01' },
  { id: 'inv5', name: 'ไม้กวาดดอกหญ้า', category: 'วัสดุทำความสะอาด', quantity: 25, unit: 'ด้าม', minThreshold: 5, location: 'B-02' },
  { id: 'inv6', name: 'แฟ้มสันกว้าง 3 นิ้ว', category: 'อุปกรณ์สำนักงาน', quantity: 60, unit: 'เล่ม', minThreshold: 15, location: 'C-01' },
  { id: 'inv7', name: 'ลวดเสียบกระดาษ', category: 'อุปกรณ์สำนักงาน', quantity: 100, unit: 'กล่อง', minThreshold: 20, location: 'C-03' },
  { id: 'inv8', name: 'หมึกเครื่องปริ้นเตอร์ HP 85A', category: 'อุปกรณ์คอมพิวเตอร์', quantity: 4, unit: 'ตลับ', minThreshold: 5, location: 'D-01' },
];

export const INITIAL_REQUESTS: Requisition[] = [
  {
    id: 'req1',
    requesterId: 'u2',
    requesterName: 'วิไลวรรณ ใจดี',
    department: 'กลุ่มสาระวิทยาศาสตร์',
    items: [
      { itemId: 'inv1', itemName: 'กระดาษ A4 80แกรม (Double A)', quantity: 2, unit: 'รีม' },
      { itemId: 'inv2', itemName: 'ปากกาไวท์บอร์ด (น้ำเงิน)', quantity: 5, unit: 'ด้าม' }
    ],
    reason: 'ใช้ในการจัดทำเอกสารการสอน',
    useDate: '2023-10-25',
    status: RequestStatus.APPROVED,
    requestDate: '2023-10-20',
    approverName: 'สมชาย รักเรียน'
  },
  {
    id: 'req2',
    requesterId: 'u3',
    requesterName: 'ประดิษฐ์ คิดค้น',
    department: 'ธุรการ',
    items: [
      { itemId: 'inv4', itemName: 'น้ำยาถูพื้น 3.8 ลิตร', quantity: 1, unit: 'แกลลอน' }
    ],
    reason: 'ทำความสะอาดห้องประชุม',
    useDate: '2023-10-26',
    status: RequestStatus.PENDING,
    requestDate: '2023-10-24'
  }
];