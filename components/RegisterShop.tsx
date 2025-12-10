
import React, { useState } from 'react';
import { Shop, Coordinates, ServiceItem, User } from '../types';
import { generateShopDescription } from '../services/geminiService';
import { ChevronLeftIcon, MapPinIcon, CameraIcon, PlusCircleIcon } from './Icons';

interface Props {
  userLocation: Coordinates | null;
  onRegister: (shop: Shop) => void;
  onCancel: () => void;
  user: User | null; // Pass current user
}

const RegisterShop: React.FC<Props> = ({ userLocation, onRegister, onCancel, user }) => {
  const [name, setName] = useState('');
  const [ownerName, setOwnerName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState('');
  const [openTime, setOpenTime] = useState('08:00');
  const [closeTime, setCloseTime] = useState('18:00');
  const [isGenerating, setIsGenerating] = useState(false);
  const [shopCoords, setShopCoords] = useState<Coordinates | null>(null);
  const [locationStatus, setLocationStatus] = useState<string>('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  
  // Service State
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [newServiceName, setNewServiceName] = useState('');
  const [newServicePrice, setNewServicePrice] = useState(''); // Raw input
  const [newServicePriceRange, setNewServicePriceRange] = useState('');

  const handleGetLocation = () => {
    setLocationStatus('Đang lấy tọa độ...');
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setShopCoords({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          });
          setLocationStatus('Đã cập nhật vị trí chính xác!');
        },
        (error) => {
          let errorMessage = 'Không thể lấy vị trí.';
          switch(error.code) {
            case error.PERMISSION_DENIED:
              errorMessage = 'Bạn đã từ chối cấp quyền vị trí.';
              break;
            case error.POSITION_UNAVAILABLE:
              errorMessage = 'Thông tin vị trí không khả dụng.';
              break;
            case error.TIMEOUT:
              errorMessage = 'Hết thời gian yêu cầu vị trí.';
              break;
          }
          console.error("Geolocation error:", error.message);
          setLocationStatus(errorMessage);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    } else {
      setLocationStatus('Trình duyệt không hỗ trợ Geolocation.');
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const imageUrl = URL.createObjectURL(file);
      setImagePreview(imageUrl);
    }
  };

  const addService = () => {
    if (newServiceName) {
      setServices([...services, { 
        id: Date.now().toString(), 
        name: newServiceName, 
        price: newServicePrice ? parseInt(newServicePrice) : 0,
        priceRange: newServicePriceRange,
        options: [] // Empty options initially
      }]);
      setNewServiceName('');
      setNewServicePrice('');
      setNewServicePriceRange('');
    }
  };

  const removeService = (index: number) => {
    const updated = [...services];
    updated.splice(index, 1);
    setServices(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shopCoords) {
      alert("Vui lòng xác nhận tọa độ cửa hàng!");
      return;
    }
    if (services.length === 0) {
      alert("Vui lòng thêm ít nhất 1 dịch vụ!");
      return;
    }
    
    setIsGenerating(true);
    const serviceNames = services.map(s => s.name);
    
    // Use AI to generate a nice description
    const description = await generateShopDescription(ownerName, serviceNames);

    const newShop: Shop = {
      id: Date.now().toString(),
      ownerId: user?.id,
      name,
      ownerName,
      coordinates: shopCoords,
      address,
      services,
      description,
      rating: 5.0, // New shops start high or 0
      reviewCount: 0,
      isOpen: true,
      openTime,
      closeTime,
      phone,
      image: imagePreview || undefined,
      products: [],
      reviews: []
    };

    onRegister(newShop);
    setIsGenerating(false);
  };

  return (
    <div className="p-4 bg-white min-h-screen pb-10">
      <button onClick={onCancel} className="mb-4 flex items-center text-gray-600">
        <ChevronLeftIcon className="w-5 h-5 mr-1" /> Quay lại
      </button>
      
      <h2 className="text-2xl font-bold mb-6 text-primary">Đăng Ký Cửa Hàng</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Shop Image Upload */}
        <div className="flex flex-col items-center justify-center mb-6">
          <div className="relative w-full h-48 bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden">
            {imagePreview ? (
              <img src={imagePreview} alt="Shop Preview" className="w-full h-full object-cover" />
            ) : (
              <label className="flex flex-col items-center cursor-pointer text-gray-500">
                <CameraIcon className="w-8 h-8 mb-2" />
                <span className="text-sm">Tải ảnh cửa tiệm</span>
                <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
              </label>
            )}
            {imagePreview && (
               <label className="absolute bottom-2 right-2 bg-black/50 text-white p-2 rounded-full cursor-pointer hover:bg-black/70">
                 <CameraIcon className="w-4 h-4" />
                 <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
               </label>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Tên Cửa Hàng</label>
          <input 
            required 
            type="text" 
            value={name} 
            onChange={e => setName(e.target.value)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 focus:border-primary focus:ring-primary"
            placeholder="Ví dụ: Sửa xe Minh Tuấn"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Tên Chủ Tiệm</label>
          <input 
            required 
            type="text" 
            value={ownerName} 
            onChange={e => setOwnerName(e.target.value)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 focus:border-primary focus:ring-primary"
            placeholder="Họ và tên"
          />
        </div>

        <div className="flex gap-4">
           <div className="flex-1">
             <label className="block text-sm font-medium text-gray-700">Giờ mở cửa</label>
             <input 
               required 
               type="time" 
               value={openTime} 
               onChange={e => setOpenTime(e.target.value)}
               className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 focus:border-primary focus:ring-primary"
             />
           </div>
           <div className="flex-1">
             <label className="block text-sm font-medium text-gray-700">Giờ đóng cửa</label>
             <input 
               required 
               type="time" 
               value={closeTime} 
               onChange={e => setCloseTime(e.target.value)}
               className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 focus:border-primary focus:ring-primary"
             />
           </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Số Điện Thoại</label>
          <input 
            required 
            type="tel" 
            value={phone} 
            onChange={e => setPhone(e.target.value)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 focus:border-primary focus:ring-primary"
            placeholder="09..."
          />
        </div>

        {/* Location Section */}
        <div className="bg-orange-50 p-4 rounded-lg border border-orange-100">
          <label className="block text-sm font-bold text-gray-700 mb-2">Vị Trí Cửa Hàng (Bắt buộc)</label>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-gray-500">
              {shopCoords 
                ? `Đã lưu: ${shopCoords.latitude.toFixed(4)}, ${shopCoords.longitude.toFixed(4)}`
                : 'Chưa có tọa độ'}
            </span>
            {locationStatus && <span className={`text-xs ml-2 ${locationStatus.includes('thành công') || locationStatus.includes('Đã cập nhật') ? 'text-green-600' : 'text-red-500'}`}>{locationStatus}</span>}
          </div>
          <button
            type="button"
            onClick={handleGetLocation}
            className="w-full flex items-center justify-center py-2 px-4 border border-orange-300 rounded-md shadow-sm text-sm font-medium text-orange-700 bg-white hover:bg-orange-50"
          >
            <MapPinIcon className="w-4 h-4 mr-2" />
            {shopCoords ? 'Cập nhật vị trí hiện tại' : 'Lấy vị trí hiện tại'}
          </button>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Địa Chỉ Hiển Thị</label>
          <input 
            required 
            type="text" 
            value={address} 
            onChange={e => setAddress(e.target.value)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 focus:border-primary focus:ring-primary"
            placeholder="Số nhà, Tên đường..."
          />
        </div>

        {/* Services & Prices */}
        <div>
           <label className="block text-sm font-medium text-gray-700 mb-2">Dịch Vụ & Khoảng Giá</label>
           <p className="text-xs text-gray-500 mb-2">Nhập khoảng giá (VD: 50k-100k) hoặc để trống nếu muốn khách liên hệ.</p>
           
           <div className="flex flex-col gap-2 mb-2 bg-gray-50 p-2 rounded border border-gray-200">
             <input 
               type="text" 
               placeholder="Tên dịch vụ (VD: Thay Nhớt)" 
               className="w-full rounded-md border border-gray-300 p-2 text-sm"
               value={newServiceName}
               onChange={e => setNewServiceName(e.target.value)}
             />
             <div className="flex gap-2">
                <input 
                  type="text" 
                  placeholder="Khoảng giá (VD: 100k - 150k)" 
                  className="flex-grow rounded-md border border-gray-300 p-2 text-sm"
                  value={newServicePriceRange}
                  onChange={e => setNewServicePriceRange(e.target.value)}
                />
                <input 
                  type="number" 
                  placeholder="Giá từ (đ)" 
                  className="w-24 rounded-md border border-gray-300 p-2 text-sm"
                  value={newServicePrice}
                  onChange={e => setNewServicePrice(e.target.value)}
                />
             </div>
             <button 
                type="button" 
                onClick={addService}
                className="w-full bg-primary text-white p-2 rounded-md flex items-center justify-center text-sm font-bold mt-1"
             >
               <PlusCircleIcon className="w-4 h-4 mr-1" /> Thêm Dịch Vụ
             </button>
           </div>
           
           {services.length > 0 && (
             <div className="bg-white rounded-md border border-gray-200 overflow-hidden">
               {services.map((s, idx) => (
                 <div key={idx} className="flex justify-between items-center p-3 border-b border-gray-100 last:border-0 text-sm">
                   <span className="font-medium text-gray-700">{s.name}</span>
                   <div className="flex items-center gap-3">
                     <span className="text-primary font-bold">
                       {s.priceRange ? s.priceRange : (s.price > 0 ? `${s.price.toLocaleString()} đ` : 'Liên hệ')}
                     </span>
                     <button type="button" onClick={() => removeService(idx)} className="text-red-500 font-bold">&times;</button>
                   </div>
                 </div>
               ))}
             </div>
           )}
           <p className="text-xs text-gray-500 mt-2">Bạn có thể cấu hình chi tiết (thương hiệu, phụ tùng, giá chính xác) trong phần Quản Lý Cửa Hàng sau khi đăng ký.</p>
        </div>

        <div className="pt-4">
          <button 
            type="submit" 
            disabled={isGenerating || !shopCoords || services.length === 0}
            className={`w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary ${(isGenerating || !shopCoords || services.length === 0) ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {isGenerating ? 'Đang tạo thông tin...' : 'Đăng Ký Cửa Hàng'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default RegisterShop;
