
import React, { useState, useEffect } from 'react';
import { User, Shop, Booking, BookingStatus, ServiceItem, ServiceOption, RevenueStat } from '../types';
import { bookingService } from '../services/bookingService';
import { notificationService } from '../services/notificationService';
import { POPULAR_BRANDS } from '../constants';
import { ChevronLeftIcon, CheckIcon, XIcon, CameraIcon, PlusCircleIcon, TrashIcon, ChartIcon, BoxIcon } from './Icons';

interface Props {
  user: User;
  shop: Shop | undefined;
  onUpdateShop: (shop: Shop) => void;
  onBack: () => void;
}

const ShopManager: React.FC<Props> = ({ user, shop, onUpdateShop, onBack }) => {
  const [activeTab, setActiveTab] = useState<'BOOKINGS' | 'SHOP_INFO' | 'STATS' | 'INVENTORY'>('BOOKINGS');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [filter, setFilter] = useState<'ALL' | 'PENDING' | 'CONFIRMED' | 'HISTORY'>('ALL');
  
  // Shop Edit State
  const [editName, setEditName] = useState(shop?.name || '');
  const [editAddress, setEditAddress] = useState(shop?.address || '');
  const [editPhone, setEditPhone] = useState(shop?.phone || '');
  const [editOpenTime, setEditOpenTime] = useState(shop?.openTime || '08:00');
  const [editCloseTime, setEditCloseTime] = useState(shop?.closeTime || '18:00');
  const [editDesc, setEditDesc] = useState(shop?.description || '');
  const [editServices, setEditServices] = useState<ServiceItem[]>(shop?.services || []);
  
  // State for adding new service
  const [newServiceName, setNewServiceName] = useState('');
  const [newServicePrice, setNewServicePrice] = useState('');
  const [newServicePriceRange, setNewServicePriceRange] = useState('');
  
  // State for expanded service options
  const [expandedServiceId, setExpandedServiceId] = useState<string | null>(null);
  const [newOptionBrand, setNewOptionBrand] = useState(POPULAR_BRANDS[0]);
  const [newOptionSpec, setNewOptionSpec] = useState('');
  const [newOptionPrice, setNewOptionPrice] = useState('');
  const [newOptionStock, setNewOptionStock] = useState('0');
  const [isCustomBrand, setIsCustomBrand] = useState(false);
  const [customBrandName, setCustomBrandName] = useState('');

  const [imagePreview, setImagePreview] = useState<string | undefined>(shop?.image);

  // Statistics State
  const [revenueStats, setRevenueStats] = useState<RevenueStat[]>([]);
  const [totalRevenue, setTotalRevenue] = useState(0);

  useEffect(() => {
    if (shop) {
      const allBookings = bookingService.getBookingsForShop(shop.id);
      // Sort by date new to old
      allBookings.sort((a, b) => new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime());
      setBookings(allBookings);

      // Calculate Stats
      if (activeTab === 'STATS') {
        const completed = allBookings.filter(b => b.status === BookingStatus.COMPLETED);
        const revenue = completed.reduce((sum, b) => sum + b.totalEstimatedPrice, 0);
        setTotalRevenue(revenue);

        // Group by day (Last 7 days)
        const statsMap: {[key: string]: RevenueStat} = {};
        completed.forEach(b => {
           const date = new Date(b.createdDate).toLocaleDateString('vi-VN');
           if (!statsMap[date]) {
             statsMap[date] = { date, revenue: 0, orders: 0 };
           }
           statsMap[date].revenue += b.totalEstimatedPrice;
           statsMap[date].orders += 1;
        });
        setRevenueStats(Object.values(statsMap).sort((a,b) => a.date.localeCompare(b.date)));
      }
    }
  }, [shop, activeTab]);

  const handleStatusUpdate = (booking: Booking, newStatus: BookingStatus) => {
    const success = bookingService.updateStatus(booking.id, newStatus);
    if (success) {
      setBookings(prev => prev.map(b => b.id === booking.id ? { ...b, status: newStatus } : b));
      
      notificationService.add(
        booking.userId,
        `Cập nhật đặt lịch`,
        `Yêu cầu sửa xe tại ${booking.shopName} đã chuyển sang trạng thái: ${
          newStatus === BookingStatus.CONFIRMED ? 'Đã xác nhận' : 
          newStatus === BookingStatus.REJECTED ? 'Bị từ chối' :
          newStatus === BookingStatus.COMPLETED ? 'Hoàn thành' : newStatus
        }`,
        'BOOKING',
        booking.id
      );
    }
  };

  const filteredBookings = bookings.filter(b => {
    if (filter === 'ALL') return true;
    if (filter === 'PENDING') return b.status === BookingStatus.PENDING;
    if (filter === 'CONFIRMED') return b.status === BookingStatus.CONFIRMED;
    if (filter === 'HISTORY') return b.status === BookingStatus.COMPLETED || b.status === BookingStatus.CANCELLED || b.status === BookingStatus.REJECTED;
    return true;
  });

  // Shop Edit Functions
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const imageUrl = URL.createObjectURL(file);
      setImagePreview(imageUrl);
    }
  };

  // Service Management
  const addService = () => {
    if (newServiceName) {
      const newService: ServiceItem = {
        id: Date.now().toString(),
        name: newServiceName,
        price: newServicePrice ? parseInt(newServicePrice) : 0,
        priceRange: newServicePriceRange,
        options: []
      };
      setEditServices([...editServices, newService]);
      setNewServiceName('');
      setNewServicePrice('');
      setNewServicePriceRange('');
    }
  };

  const removeService = (index: number) => {
    const updated = [...editServices];
    updated.splice(index, 1);
    setEditServices(updated);
  };

  // Option Management with Stock
  const addOptionToService = (serviceId: string) => {
    const brand = isCustomBrand ? customBrandName : newOptionBrand;
    
    if (brand && newOptionPrice) {
      setEditServices(prev => prev.map(s => {
        if (s.id === serviceId) {
          const newOption: ServiceOption = {
            id: Date.now().toString(),
            name: `${brand} ${newOptionSpec}`.trim(),
            brand: brand,
            spec: newOptionSpec,
            price: parseInt(newOptionPrice),
            stock: parseInt(newOptionStock || '0')
          };
          return { ...s, options: [...(s.options || []), newOption] };
        }
        return s;
      }));
      setNewOptionSpec('');
      setNewOptionPrice('');
      setNewOptionStock('0');
      setCustomBrandName('');
    }
  };

  const removeOptionFromService = (serviceId: string, optionIndex: number) => {
    setEditServices(prev => prev.map(s => {
      if (s.id === serviceId && s.options) {
        const newOpts = [...s.options];
        newOpts.splice(optionIndex, 1);
        return { ...s, options: newOpts };
      }
      return s;
    }));
  };

  const updateOptionStock = (serviceId: string, optionId: string, newStock: number) => {
     setEditServices(prev => prev.map(s => {
        if (s.id === serviceId && s.options) {
           return {
             ...s,
             options: s.options.map(opt => opt.id === optionId ? { ...opt, stock: newStock } : opt)
           }
        }
        return s;
     }));
  };

  const handleSaveShop = (e: React.FormEvent) => {
    e.preventDefault();
    if (shop) {
      const updatedShop: Shop = {
        ...shop,
        name: editName,
        address: editAddress,
        phone: editPhone,
        openTime: editOpenTime,
        closeTime: editCloseTime,
        description: editDesc,
        services: editServices,
        image: imagePreview
      };
      onUpdateShop(updatedShop);
      alert('Đã cập nhật thông tin cửa hàng!');
    }
  };

  if (!shop) {
    return (
      <div className="p-4 bg-white min-h-screen flex flex-col items-center justify-center">
        <p className="text-gray-500 mb-4">Bạn chưa có cửa hàng nào.</p>
        <button onClick={onBack} className="text-primary font-bold">Quay lại</button>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen pb-20">
      <div className="bg-white shadow-sm p-4 sticky top-0 z-20 flex items-center justify-between">
        <button onClick={onBack} className="text-gray-600 flex items-center">
           <ChevronLeftIcon className="w-5 h-5 mr-1"/> Trang chủ
        </button>
        <h1 className="font-bold text-lg text-gray-800">Quản Lý Cửa Hàng</h1>
        <div className="w-6"></div> {/* Spacer */}
      </div>

      <div className="flex bg-white border-b border-gray-200 overflow-x-auto">
        <button onClick={() => setActiveTab('BOOKINGS')} className={`flex-1 py-3 text-xs font-bold whitespace-nowrap border-b-2 px-2 ${activeTab === 'BOOKINGS' ? 'border-primary text-primary' : 'border-transparent text-gray-500'}`}>Đặt Lịch</button>
        <button onClick={() => setActiveTab('SHOP_INFO')} className={`flex-1 py-3 text-xs font-bold whitespace-nowrap border-b-2 px-2 ${activeTab === 'SHOP_INFO' ? 'border-primary text-primary' : 'border-transparent text-gray-500'}`}>Thông Tin</button>
        <button onClick={() => setActiveTab('STATS')} className={`flex-1 py-3 text-xs font-bold whitespace-nowrap border-b-2 px-2 flex items-center justify-center ${activeTab === 'STATS' ? 'border-primary text-primary' : 'border-transparent text-gray-500'}`}>
           <ChartIcon className="w-4 h-4 mr-1" /> Thống Kê
        </button>
        <button onClick={() => setActiveTab('INVENTORY')} className={`flex-1 py-3 text-xs font-bold whitespace-nowrap border-b-2 px-2 flex items-center justify-center ${activeTab === 'INVENTORY' ? 'border-primary text-primary' : 'border-transparent text-gray-500'}`}>
           <BoxIcon className="w-4 h-4 mr-1" /> Kho Hàng
        </button>
      </div>

      <div className="p-4">
        {activeTab === 'BOOKINGS' && (
          <div>
            <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
              {['ALL', 'PENDING', 'CONFIRMED', 'HISTORY'].map((f) => (
                <button 
                  key={f}
                  onClick={() => setFilter(f as any)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap ${filter === f ? 'bg-gray-800 text-white' : 'bg-white border border-gray-200 text-gray-600'}`}
                >
                  {f === 'ALL' ? 'Tất cả' : f === 'PENDING' ? 'Chờ duyệt' : f === 'CONFIRMED' ? 'Đã nhận' : 'Lịch sử'}
                </button>
              ))}
            </div>

            <div className="space-y-4">
              {filteredBookings.length === 0 ? (
                <p className="text-center text-gray-400 py-8 text-sm">Không có lịch đặt nào.</p>
              ) : (
                filteredBookings.map(booking => (
                  <div key={booking.id} className={`bg-white rounded-xl shadow-sm border p-4 ${booking.isSOS ? 'border-red-300 ring-1 ring-red-100' : 'border-gray-100'}`}>
                    <div className="flex justify-between items-start mb-2">
                      <div>
                         <div className="flex items-center gap-2">
                            {booking.isSOS && <span className="bg-red-600 text-white text-[10px] px-1.5 py-0.5 rounded font-black animate-pulse">SOS</span>}
                            <span className="font-bold text-gray-900">{booking.userName}</span>
                         </div>
                        <div className="text-xs text-gray-500">{booking.userPhone}</div>
                      </div>
                      <span className={`text-[10px] px-2 py-1 rounded font-bold ${
                        booking.status === BookingStatus.PENDING ? 'bg-yellow-100 text-yellow-700' :
                        booking.status === BookingStatus.CONFIRMED ? 'bg-blue-100 text-blue-700' :
                        booking.status === BookingStatus.COMPLETED ? 'bg-green-100 text-green-700' :
                        'bg-gray-100 text-gray-600'
                      }`}>
                        {booking.status === BookingStatus.PENDING ? 'Chờ duyệt' :
                         booking.status === BookingStatus.CONFIRMED ? 'Đã nhận' :
                         booking.status === BookingStatus.COMPLETED ? 'Hoàn thành' :
                         booking.status === BookingStatus.CANCELLED ? 'Đã hủy' : 'Từ chối'}
                      </span>
                    </div>

                    <div className="text-sm text-gray-600 mb-2">
                      <p><span className="font-medium">Thời gian:</span> {new Date(booking.time).toLocaleString('vi-VN')}</p>
                      <p><span className="font-medium">Vấn đề:</span> {booking.issueDescription || 'Không có mô tả'}</p>
                      {booking.selectedServices.length > 0 && (
                        <div className="mt-1">
                          <span className="font-medium">Dịch vụ:</span> {booking.selectedServices.map(s => s.name).join(', ')}
                        </div>
                      )}
                    </div>
                    
                    <div className="text-right font-bold text-primary mb-3">
                      {booking.totalEstimatedPrice > 0 ? `Tổng dự kiến: ${booking.totalEstimatedPrice.toLocaleString()}đ` : 'Giá thương lượng'}
                    </div>

                    <div className="flex gap-2 border-t pt-3">
                      {booking.status === BookingStatus.PENDING && (
                        <>
                          <button onClick={() => handleStatusUpdate(booking, BookingStatus.REJECTED)} className="flex-1 py-2 bg-gray-100 text-gray-600 rounded-lg text-xs font-bold flex items-center justify-center hover:bg-gray-200">
                             <XIcon className="w-4 h-4 mr-1"/> Từ chối
                          </button>
                          <button onClick={() => handleStatusUpdate(booking, BookingStatus.CONFIRMED)} className="flex-1 py-2 bg-primary text-white rounded-lg text-xs font-bold flex items-center justify-center hover:bg-orange-600">
                             <CheckIcon className="w-4 h-4 mr-1"/> Nhận khách
                          </button>
                        </>
                      )}
                      
                      {booking.status === BookingStatus.CONFIRMED && (
                        <button onClick={() => handleStatusUpdate(booking, BookingStatus.COMPLETED)} className="flex-1 py-2 bg-green-600 text-white rounded-lg text-xs font-bold flex items-center justify-center hover:bg-green-700">
                            <CheckIcon className="w-4 h-4 mr-1"/> Hoàn thành sửa chữa
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'STATS' && (
           <div className="space-y-4">
              <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 text-center">
                 <p className="text-sm text-gray-500 font-bold uppercase">Tổng Doanh Thu</p>
                 <p className="text-3xl font-black text-primary mt-1">{totalRevenue.toLocaleString()} đ</p>
                 <p className="text-xs text-gray-400 mt-2">Đã hoàn thành {bookings.filter(b => b.status === BookingStatus.COMPLETED).length} đơn</p>
              </div>

              <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                 <h3 className="text-sm font-bold text-gray-700 mb-4">Chi tiết theo ngày</h3>
                 {revenueStats.length > 0 ? (
                   <div className="space-y-3">
                      {revenueStats.map((stat, idx) => (
                        <div key={idx} className="flex justify-between items-center text-sm border-b border-gray-50 pb-2 last:border-0">
                           <div>
                              <span className="font-bold text-gray-800">{stat.date}</span>
                              <span className="text-xs text-gray-500 block">{stat.orders} đơn hàng</span>
                           </div>
                           <span className="font-bold text-primary">{stat.revenue.toLocaleString()} đ</span>
                        </div>
                      ))}
                   </div>
                 ) : (
                    <p className="text-center text-gray-400 text-xs py-4">Chưa có dữ liệu thống kê.</p>
                 )}
              </div>
           </div>
        )}

        {activeTab === 'INVENTORY' && (
           <div>
              <p className="text-xs text-gray-500 mb-4 bg-yellow-50 p-2 rounded border border-yellow-100">
                 Quản lý số lượng phụ tùng. Khi số lượng về 0, khách hàng sẽ không thể chọn phụ tùng này khi đặt lịch.
              </p>
              
              <div className="space-y-3">
                 {editServices.filter(s => s.options && s.options.length > 0).map(s => (
                    <div key={s.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                       <div className="bg-gray-100 p-2 font-bold text-gray-700 text-sm">{s.name}</div>
                       <div className="divide-y divide-gray-100">
                          {s.options!.map(opt => (
                             <div key={opt.id} className="p-3 flex justify-between items-center">
                                <div>
                                   <div className="font-bold text-sm text-gray-800">{opt.name}</div>
                                   <div className="text-xs text-gray-500">{opt.price.toLocaleString()} đ</div>
                                </div>
                                <div className="flex items-center gap-2">
                                   <span className="text-xs text-gray-500">Tồn:</span>
                                   <input 
                                     type="number" 
                                     className="w-16 border border-gray-300 rounded p-1 text-center font-bold text-sm"
                                     value={opt.stock ?? 0}
                                     onChange={(e) => updateOptionStock(s.id, opt.id, parseInt(e.target.value))}
                                   />
                                </div>
                             </div>
                          ))}
                       </div>
                    </div>
                 ))}
                 {editServices.every(s => !s.options || s.options.length === 0) && (
                    <p className="text-center text-gray-400 py-4 text-sm">Chưa có dịch vụ nào có tùy chọn phụ tùng để quản lý kho.</p>
                 )}
              </div>
              <button 
                 onClick={handleSaveShop} 
                 className="mt-4 w-full py-3 bg-primary text-white font-bold rounded-lg shadow-md hover:bg-orange-600 transition"
              >
                Cập Nhật Kho
              </button>
           </div>
        )}

        {activeTab === 'SHOP_INFO' && (
          <form onSubmit={handleSaveShop} className="space-y-4">
             {/* ... (Basic Info Inputs same as before) ... */}
             <div className="flex flex-col items-center justify-center mb-6">
               <div className="relative w-full h-48 bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden">
                 {imagePreview ? (
                   <img src={imagePreview} alt="Shop Preview" className="w-full h-full object-cover" />
                 ) : (
                   <span className="text-gray-400">Chưa có ảnh</span>
                 )}
                 <label className="absolute bottom-2 right-2 bg-black/50 text-white p-2 rounded-full cursor-pointer hover:bg-black/70">
                    <CameraIcon className="w-4 h-4" />
                    <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                 </label>
               </div>
             </div>

             <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Tên cửa hàng</label>
                <input required value={editName} onChange={e => setEditName(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg text-sm" />
             </div>
             
              <div className="flex gap-4">
               <div className="flex-1">
                 <label className="block text-xs font-bold text-gray-700 mb-1">Mở cửa</label>
                 <input type="time" required value={editOpenTime} onChange={e => setEditOpenTime(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg text-sm" />
               </div>
               <div className="flex-1">
                 <label className="block text-xs font-bold text-gray-700 mb-1">Đóng cửa</label>
                 <input type="time" required value={editCloseTime} onChange={e => setEditCloseTime(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg text-sm" />
               </div>
             </div>
             
             <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Địa chỉ</label>
                <input required value={editAddress} onChange={e => setEditAddress(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg text-sm" />
             </div>

             {/* ADVANCED SERVICE CONFIGURATION */}
             <div className="bg-gray-100 p-4 rounded-xl border border-gray-200">
               <label className="block text-sm font-bold text-gray-800 mb-3 uppercase tracking-wide">Cấu hình Dịch Vụ & Phụ Tùng</label>
               
               <div className="flex flex-col gap-2 mb-4 bg-white p-3 rounded-lg shadow-sm">
                 <input type="text" placeholder="Tên DV (VD: Thay Nhớt)" className="w-full rounded-md border border-gray-300 p-2 text-sm" value={newServiceName} onChange={e => setNewServiceName(e.target.value)} />
                 <div className="flex gap-2">
                    <input type="text" placeholder="Khoảng giá (VD: 50k-100k)" className="flex-grow rounded-md border border-gray-300 p-2 text-sm" value={newServicePriceRange} onChange={e => setNewServicePriceRange(e.target.value)} />
                    <input type="number" placeholder="Giá từ" className="w-24 rounded-md border border-gray-300 p-2 text-sm" value={newServicePrice} onChange={e => setNewServicePrice(e.target.value)} />
                 </div>
                 <button type="button" onClick={addService} className="bg-primary text-white w-full rounded-md text-sm font-bold py-2 mt-1">Thêm Dịch Vụ Mới</button>
               </div>
               
               <div className="space-y-3">
                 {editServices.map((s, idx) => (
                   <div key={s.id} className="bg-white rounded-lg border border-gray-300 overflow-hidden shadow-sm">
                     <div className="flex justify-between items-center p-3 bg-gray-50 border-b border-gray-200">
                       <div className="font-bold text-gray-800 text-sm">{s.name}</div>
                       <div className="flex items-center gap-3">
                         <span className="text-gray-600 text-xs font-bold">
                            {s.priceRange ? s.priceRange : (s.price > 0 ? `${s.price.toLocaleString()}đ` : 'Liên hệ')}
                         </span>
                         <button type="button" onClick={() => setExpandedServiceId(expandedServiceId === s.id ? null : s.id)} className="text-blue-600 text-xs font-bold hover:underline bg-blue-50 px-2 py-1 rounded">
                           {expandedServiceId === s.id ? 'Thu gọn' : 'Cấu hình'}
                         </button>
                         <button type="button" onClick={() => removeService(idx)} className="text-red-500"><TrashIcon className="w-4 h-4"/></button>
                       </div>
                     </div>

                     {expandedServiceId === s.id && (
                       <div className="p-3 bg-blue-50/50">
                          <p className="text-[10px] text-gray-500 uppercase font-bold mb-2">Thêm tùy chọn & Tồn kho</p>
                          
                          {s.options && s.options.length > 0 && (
                            <div className="space-y-2 mb-3">
                               {s.options.map((opt, oIdx) => (
                                 <div key={opt.id} className="flex items-center justify-between text-xs bg-white p-2 rounded border border-blue-100 shadow-sm">
                                   <div className="flex flex-col">
                                      <span className="font-bold text-gray-800">{opt.brand}</span>
                                      <span className="text-gray-500 text-[10px]">{opt.spec}</span>
                                   </div>
                                   <div className="flex items-center gap-3">
                                     <span className="text-primary font-bold">{opt.price.toLocaleString()}đ</span>
                                     <span className="text-gray-500 text-[10px] bg-gray-100 px-1 rounded">Kho: {opt.stock}</span>
                                     <button type="button" onClick={() => removeOptionFromService(s.id, oIdx)} className="text-red-400 font-bold hover:text-red-600">x</button>
                                   </div>
                                 </div>
                               ))}
                            </div>
                          )}

                          <div className="grid grid-cols-2 gap-2 p-2 bg-white rounded border border-blue-200">
                             <div className="col-span-2 sm:col-span-1">
                                <label className="block text-[10px] font-bold text-gray-500 mb-1">Thương hiệu</label>
                                <select 
                                  className="w-full p-1.5 text-xs border rounded bg-gray-50"
                                  value={isCustomBrand ? 'Khác' : newOptionBrand}
                                  onChange={(e) => {
                                    if (e.target.value === 'Khác') {
                                      setIsCustomBrand(true);
                                    } else {
                                      setIsCustomBrand(false);
                                      setNewOptionBrand(e.target.value);
                                    }
                                  }}
                                >
                                  {POPULAR_BRANDS.map(brand => (
                                    <option key={brand} value={brand}>{brand}</option>
                                  ))}
                                </select>
                                {isCustomBrand && (
                                  <input 
                                    className="w-full mt-1 p-1.5 text-xs border rounded"
                                    placeholder="Nhập tên hãng..."
                                    value={customBrandName}
                                    onChange={e => setCustomBrandName(e.target.value)}
                                  />
                                )}
                             </div>
                             
                             <div>
                                <label className="block text-[10px] font-bold text-gray-500 mb-1">Thông số / Tên SP</label>
                                <input 
                                  className="w-full p-1.5 text-xs border rounded" 
                                  placeholder="VD: 0.8L, 10W-40" 
                                  value={newOptionSpec} 
                                  onChange={e => setNewOptionSpec(e.target.value)} 
                                />
                             </div>

                             <div className="col-span-2 flex gap-2 items-end">
                               <div className="flex-1">
                                  <label className="block text-[10px] font-bold text-gray-500 mb-1">Giá bán</label>
                                  <input 
                                    className="w-full p-1.5 text-xs border rounded" 
                                    type="number" 
                                    placeholder="0" 
                                    value={newOptionPrice} 
                                    onChange={e => setNewOptionPrice(e.target.value)} 
                                  />
                               </div>
                               <div className="w-16">
                                  <label className="block text-[10px] font-bold text-gray-500 mb-1">Số lượng</label>
                                  <input 
                                    className="w-full p-1.5 text-xs border rounded" 
                                    type="number" 
                                    placeholder="0" 
                                    value={newOptionStock} 
                                    onChange={e => setNewOptionStock(e.target.value)} 
                                  />
                               </div>
                               <button type="button" onClick={() => addOptionToService(s.id)} className="bg-blue-600 text-white px-3 py-1.5 rounded text-xs font-bold hover:bg-blue-700 h-fit mb-[1px]">Thêm</button>
                             </div>
                          </div>
                       </div>
                     )}
                   </div>
                 ))}
               </div>
             </div>

             <button type="submit" className="w-full py-3 bg-primary text-white font-bold rounded-lg shadow-md hover:bg-orange-600 transition">Lưu Thay Đổi</button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ShopManager;
