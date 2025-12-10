
import { Shop } from './types';

// Danh sách thương hiệu phổ biến cho Dropdown
export const POPULAR_BRANDS = [
  'Honda', 'Yamaha', 'Suzuki', 'Piaggio', 'Sym', // Xe
  'Castrol', 'Motul', 'Shell', 'Repsol', 'Liqui Moly', 'Total', // Nhớt
  'Michelin', 'Chengshin', 'Maxxis', 'Dunlop', 'IRC', // Lốp
  'Did', 'Recto', 'Redleo', // Sên nhông dĩa
  'Brembo', 'Nissin', 'RCB (Racing Boy)', // Phanh/Phuộc
  'GS', 'Globe', 'Đồng Nai', // Bình điện
  'Denso', 'NGK', // Bugi
  'Khác'
];

// Center point assumption: Aeon Mall Binh Tan (approx 10.761, 106.613)

export const INITIAL_SHOPS: Shop[] = [
  {
    id: '1',
    name: 'Sửa xe Chú Ba (Tên Lửa)',
    ownerName: 'Nguyễn Văn Ba',
    coordinates: { latitude: 10.7554, longitude: 106.6105 }, // Near Ten Lua
    address: '123 Đường Tên Lửa, Bình Tân',
    services: [
      { id: 's1', name: 'vá xe', price: 20000 },
      { 
        id: 's2', 
        name: 'thay nhớt', 
        price: 120000,
        options: [
          { id: 'o1', name: 'Castrol Power 1 0.8L', brand: 'Castrol', spec: '0.8L', price: 120000, stock: 10 },
          { id: 'o2', name: 'Castrol Power 1 1L', brand: 'Castrol', spec: '1L', price: 140000, stock: 5 },
          { id: 'o3', name: 'Motul 3100 Silver', brand: 'Motul', spec: '0.8L', price: 110000, stock: 0 }, // Out of stock demo
          { id: 'o4', name: 'Honda Chính Hãng', brand: 'Honda', spec: '0.8L', price: 100000, stock: 20 },
        ]
      },
      { id: 's3', name: 'bơm hơi', price: 5000 },
      { id: 's4', name: 'tăng sên', price: 10000 }
    ],
    description: 'Chuyên trị các dòng xe số, giá bình dân. Mở cửa tới 9h tối.',
    rating: 4.8,
    reviewCount: 120,
    isOpen: true,
    openTime: '07:00',
    closeTime: '21:00',
    phone: '0901234567',
    image: 'https://images.unsplash.com/photo-1599256621730-d3ae4a9720a5?w=800&auto=format&fit=crop',
    products: [],
    reviews: [
      { id: 'r1', userId: 'u1', userName: 'Hùng', rating: 5, comment: 'Chú Ba làm rất kỹ, giá rẻ', date: '2023-10-12' }
    ]
  },
  {
    id: '2',
    name: 'Honda Head Phát Tiến',
    ownerName: 'Phát Tiến Group',
    coordinates: { latitude: 10.7456, longitude: 106.6201 }, // Kinh Duong Vuong
    address: '456 Kinh Dương Vương, Bình Tân',
    services: [
      { id: 's1', name: 'bảo dưỡng toàn bộ', price: 300000 },
      { id: 's2', name: 'thay nhớt hãng', price: 150000, stock: 100 },
      { id: 's3', name: 'sơn xe', price: 2500000 },
      { id: 's4', name: 'làm máy', price: 1500000 }
    ],
    description: 'Trung tâm bảo dưỡng chính hãng, thiết bị hiện đại, phòng chờ máy lạnh.',
    rating: 4.2,
    reviewCount: 340,
    isOpen: true,
    openTime: '08:00',
    closeTime: '17:30',
    phone: '02838383838',
    image: 'https://images.unsplash.com/photo-1533558166662-722a490d1964?w=800&auto=format&fit=crop',
    products: [
      { id: 'p1', name: 'Nhớt Honda', price: 120000, category: 'part', description: 'Nhớt chính hãng cho xe tay ga', image: 'https://placehold.co/100x100?text=Oil', stock: 50 },
      { id: 'p2', name: 'Vision 2019 Cũ', price: 15000000, category: 'vehicle', description: 'Xe nữ đi kỹ, ODO 20000km', image: 'https://placehold.co/100x100?text=Vision', stock: 1 }
    ],
    reviews: []
  },
  {
    id: '3',
    name: 'Garage Motor Tốc Độ',
    ownerName: 'Trần Tốc',
    coordinates: { latitude: 10.7720, longitude: 106.5950 }, // Near QL1A
    address: '789 QL1A, Bình Hưng Hòa B, Bình Tân',
    services: [
      { id: 's1', name: 'độ xe', price: 5000000 },
      { id: 's2', name: 'làm nồi', price: 800000 },
      { id: 's3', name: 'điện xe', price: 300000 },
      { id: 's4', name: 'dyno test', price: 500000 }
    ],
    description: 'Chuyên độ xe Exciter, Winner, Raider. Bao mạnh, bao bốc đầu.',
    rating: 4.9,
    reviewCount: 55,
    isOpen: true,
    openTime: '09:00',
    closeTime: '18:00',
    phone: '0909998887',
    image: 'https://images.unsplash.com/photo-1552168324-d612d77725e3?w=800&auto=format&fit=crop',
    products: [
       { id: 'p3', name: 'Pô Akrapovic Fake 1', price: 1500000, category: 'part', description: 'Tiếng ấm, bao lực', image: 'https://placehold.co/100x100?text=Exhaust', stock: 3 }
    ],
    reviews: []
  },
  {
    id: '4',
    name: 'Tiệm Sửa Xe Anh Tư',
    ownerName: 'Lê Văn Tư',
    coordinates: { latitude: 10.7610, longitude: 106.6135 }, // Near Aeon Mall
    address: 'Số 1 Đường 17A, Bình Trị Đông B',
    services: [
      { id: 's1', name: 'rửa xe', price: 30000 },
      { id: 's2', name: 'vá ép', price: 40000 },
      { id: 's3', name: 'thay bình', price: 350000, stock: 5 }
    ],
    description: 'Ngay sau Aeon Mall, phục vụ nhanh chóng.',
    rating: 4.0,
    reviewCount: 20,
    isOpen: true,
    openTime: '06:30',
    closeTime: '19:00',
    phone: '0912345678',
    image: 'https://images.unsplash.com/photo-1487754180451-c456f719a1fc?w=800&auto=format&fit=crop',
    products: [],
    reviews: []
  },
  {
    id: '5',
    name: 'Yamaha Town Bình Tân',
    ownerName: 'Yamaha VN',
    coordinates: { latitude: 10.7500, longitude: 106.6000 }, // Ho Hoc Lam
    address: '100 Hồ Học Lãm, An Lạc',
    services: [
      { id: 's1', name: 'bảo dưỡng xe ga', price: 250000 },
      { id: 's2', name: 'bảo dưỡng xe số', price: 150000 },
      { id: 's3', name: 'thay phụ tùng', price: 0 }
    ],
    description: 'Đại lý ủy quyền Yamaha 3S.',
    rating: 4.5,
    reviewCount: 210,
    isOpen: true,
    openTime: '08:00',
    closeTime: '17:00',
    phone: '02811223344',
    image: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=800&auto=format&fit=crop',
    products: [],
    reviews: []
  },
  {
    id: '6',
    name: 'Sửa xe Cứu Hộ 24/7',
    ownerName: 'Đội SOS Bình Tân',
    coordinates: { latitude: 10.7650, longitude: 106.6050 }, // Mobile
    address: 'Lưu động khu vực Bình Tân',
    services: [
      { id: 's1', name: 'cứu hộ', price: 100000 },
      { id: 's2', name: 'kích bình', price: 50000 },
      { id: 's3', name: 'vá xe đêm', price: 50000 }
    ],
    description: 'Gọi là có mặt sau 15 phút. Phục vụ xuyên đêm.',
    rating: 4.7,
    reviewCount: 88,
    isOpen: true,
    openTime: '00:00',
    closeTime: '23:59',
    phone: '0999888777',
    image: 'https://images.unsplash.com/photo-1625043484555-47841a754388?w=800&auto=format&fit=crop',
    products: [],
    reviews: []
  },
  {
    id: '7',
    name: 'Tiệm Tay Ga Minh Long',
    ownerName: 'Minh Long',
    coordinates: { latitude: 10.7580, longitude: 106.6150 },
    address: '32 Vành Đai Trong, Bình Trị Đông B',
    services: [
      { id: 's1', name: 'vệ sinh nồi', price: 150000 },
      { id: 's2', name: 'làm chén cổ', price: 250000 },
      { 
        id: 's3', 
        name: 'thay lốp không ruột', 
        price: 450000,
        options: [
           { id: 't1', name: 'Chengshin 90/90-14', brand: 'Chengshin', spec: '90/90-14', price: 450000, stock: 4 },
           { id: 't2', name: 'Michelin City Grip 90/90-14', brand: 'Michelin', spec: '90/90-14', price: 850000, stock: 2 }
        ]
      }
    ],
    description: 'Chuyên SH, Vario, AirBlade. Thợ tay nghề cao.',
    rating: 4.3,
    reviewCount: 45,
    isOpen: true,
    openTime: '08:00',
    closeTime: '18:30',
    phone: '0933445566',
    image: 'https://images.unsplash.com/photo-1504222490245-4367b8b79d20?w=800&auto=format&fit=crop',
    products: [],
    reviews: []
  },
  {
    id: '8',
    name: 'Sửa xe Giá Rẻ',
    ownerName: 'Cô Năm',
    coordinates: { latitude: 10.7400, longitude: 106.6100 }, // Near Vo Van Kiet
    address: 'Hẻm 50 Võ Văn Kiệt',
    services: [
      { id: 's1', name: 'bơm hơi', price: 2000 },
      { id: 's2', name: 'vá xe đạp', price: 10000 },
      { id: 's3', name: 'vá xe máy', price: 15000 }
    ],
    description: 'Tiệm nhỏ trong hẻm, giá sinh viên.',
    rating: 5.0,
    reviewCount: 15,
    isOpen: true,
    openTime: '06:00',
    closeTime: '20:00',
    phone: '0908000000',
    image: 'https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?w=800&auto=format&fit=crop',
    products: [],
    reviews: []
  },
  {
    id: '9',
    name: 'Trung Tâm Lốp Xe Michelin',
    ownerName: 'Đại Lý Lốp',
    coordinates: { latitude: 10.7520, longitude: 106.6180 },
    address: '200 Kinh Dương Vương',
    services: [
      { id: 's1', name: 'thay lốp Michelin', price: 600000, stock: 100 },
      { id: 's2', name: 'cân mâm', price: 50000 },
      { id: 's3', name: 'bấm chì', price: 30000 }
    ],
    description: 'Chuyên lốp xe chính hãng, máy ra vào vỏ hiện đại.',
    rating: 4.6,
    reviewCount: 90,
    isOpen: true,
    openTime: '08:00',
    closeTime: '18:00',
    phone: '02899999999',
    image: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=800&auto=format&fit=crop',
    products: [],
    reviews: []
  },
  {
    id: '10',
    name: 'Sửa xe Hưng Thịnh',
    ownerName: 'Hưng',
    coordinates: { latitude: 10.7700, longitude: 106.6000 }, // Le Trong Tan
    address: '150 Lê Trọng Tấn',
    services: [
      { id: 's1', name: 'hàn yếm', price: 50000 },
      { id: 's2', name: 'sơn dặm', price: 100000 },
      { id: 's3', name: 'rút căm', price: 80000 }
    ],
    description: 'Thợ già kinh nghiệm, chuyên trị bệnh lạ.',
    rating: 4.1,
    reviewCount: 30,
    isOpen: true,
    openTime: '08:00',
    closeTime: '19:00',
    phone: '0977888999',
    image: 'https://images.unsplash.com/photo-1590240366657-61e779b7642a?w=800&auto=format&fit=crop',
    products: [],
    reviews: []
  },
  {
    id: '11',
    name: 'Garage Ô Tô - Xe Máy Tân Bình',
    ownerName: 'Tân',
    coordinates: { latitude: 10.7800, longitude: 106.5900 }, // Tan Ky Tan Quy
    address: '300 Tân Kỳ Tân Quý',
    services: [
      { id: 's1', name: 'rửa xe bọt tuyết', price: 50000 },
      { id: 's2', name: 'thay dầu', price: 200000, stock: 30 },
      { id: 's3', name: 'đánh bóng', price: 300000 }
    ],
    description: 'Rộng rãi, có chỗ đậu ô tô.',
    rating: 4.4,
    reviewCount: 60,
    isOpen: true,
    openTime: '07:30',
    closeTime: '18:30',
    phone: '0911223344',
    image: 'https://images.unsplash.com/photo-1498887960847-2a5e46312788?w=800&auto=format&fit=crop',
    products: [],
    reviews: []
  },
  {
    id: '12',
    name: 'Sửa xe Đêm Sài Gòn',
    ownerName: 'Hội Xe Đêm',
    coordinates: { latitude: 10.7480, longitude: 106.6250 }, // Near roundabout
    address: 'Vòng xoay Phú Lâm (Bình Tân giáp Q6)',
    services: [
      { id: 's1', name: 'cứu hộ đêm', price: 150000 },
      { id: 's2', name: 'đổ xăng lẻ', price: 30000 },
      { id: 's3', name: 'sửa nhanh', price: 50000 }
    ],
    description: 'Hoạt động từ 18h đến 6h sáng hôm sau.',
    rating: 4.8,
    reviewCount: 200,
    isOpen: false, // Calculated at runtime based on time
    openTime: '18:00',
    closeTime: '06:00',
    phone: '0909090909',
    image: 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?w=800&auto=format&fit=crop',
    products: [],
    reviews: []
  },
  {
    id: '13',
    name: 'Phụ Tùng Kiều Trang',
    ownerName: 'Cô Kiều',
    coordinates: { latitude: 10.7560, longitude: 106.6080 },
    address: '50 Đường số 7',
    services: [
      { id: 's1', name: 'lắp khóa chống trộm', price: 500000, stock: 10 },
      { id: 's2', name: 'lắp định vị', price: 1200000, stock: 5 },
      { id: 's3', name: 'thay ổ khóa', price: 300000, stock: 8 }
    ],
    description: 'Chuyên đồ chơi xe, khóa smartkey.',
    rating: 4.5,
    reviewCount: 75,
    isOpen: true,
    openTime: '09:00',
    closeTime: '20:00',
    phone: '0988776655',
    image: 'https://images.unsplash.com/photo-1507767358742-d60d3d51f28e?w=800&auto=format&fit=crop',
    products: [
        { id: 'p4', name: 'Smartkey Honda', price: 3500000, category: 'part', description: 'Full bộ', image: 'https://placehold.co/100x100?text=Key', stock: 3 }
    ],
    reviews: []
  },
  {
    id: '14',
    name: 'Tiệm Sửa Xe Hữu Nghị',
    ownerName: 'Anh Hữu',
    coordinates: { latitude: 10.7630, longitude: 106.5980 },
    address: '100 Hương Lộ 2',
    services: [
      { id: 's1', name: 'súc béc phun', price: 100000 },
      { id: 's2', name: 'vệ sinh buồng đốt', price: 150000 },
      { id: 's3', name: 'canh chỉnh xăng gió', price: 50000 }
    ],
    description: 'Máy móc chuyên dụng, làm kỹ.',
    rating: 4.3,
    reviewCount: 33,
    isOpen: true,
    openTime: '08:00',
    closeTime: '18:00',
    phone: '0912121212',
    image: 'https://images.unsplash.com/photo-1563889958749-62568f5660d3?w=800&auto=format&fit=crop',
    products: [],
    reviews: []
  },
  {
    id: '15',
    name: 'Trạm Rửa Xe Bọt Tuyết 555',
    ownerName: 'Tám',
    coordinates: { latitude: 10.7590, longitude: 106.6120 },
    address: '55 Đường số 1',
    services: [
      { id: 's1', name: 'rửa xe máy', price: 25000 },
      { id: 's2', name: 'rửa ô tô', price: 80000 },
      { id: 's3', name: 'hút bụi', price: 30000 },
      { id: 's4', name: 'dọn nội thất', price: 500000 }
    ],
    description: 'Rửa siêu sạch, có cà phê ngồi chờ.',
    rating: 4.6,
    reviewCount: 110,
    isOpen: true,
    openTime: '07:00',
    closeTime: '19:00',
    phone: '0933333333',
    image: 'https://images.unsplash.com/photo-1601362840469-51e4d8d58785?w=800&auto=format&fit=crop',
    products: [],
    reviews: []
  }
];
