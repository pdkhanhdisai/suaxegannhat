
import React, { useState, useEffect } from 'react';
import { Shop, Review, User, ServiceItem } from '../types';
import { ChevronLeftIcon, StarIcon, PhoneIcon, DirectionIcon, UserIcon, MapPinIcon, CalendarIcon, SOSIcon } from './Icons';
import { bookingService } from '../services/bookingService';
import { notificationService } from '../services/notificationService';

interface Props {
  shop: Shop;
  currentUser: User | null;
  onBack: () => void;
  onAddReview: (shopId: string, review: Review) => void;
  onRequireLogin: () => void; // Callback when guest tries to book
  initialIsSOS?: boolean; // If opened via SOS button
}

const ShopDetail: React.FC<Props> = ({ shop, currentUser, onBack, onAddReview, onRequireLogin, initialIsSOS = false }) => {
  const [showBooking, setShowBooking] = useState(false); // Default to false, effect handles initialSOS
  const [bookingStatus, setBookingStatus] = useState<'idle' | 'success'>('idle');
  
  // Booking Form State
  const [bookName, setBookName] = useState(currentUser?.name || '');
  const [bookPhone, setBookPhone] = useState(currentUser?.phone || '');
  const [bookIssue, setBookIssue] = useState('');
  const [bookTime, setBookTime] = useState('');
  
  const [selectedServices, setSelectedServices] = useState<ServiceItem[]>([]);
  const [selectedOptionsMap, setSelectedOptionsMap] = useState<{[key: string]: string}>({});

  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState('');

  // Handle SOS Mode on Mount
  useEffect(() => {
    if (initialIsSOS) {
       // Auto set SOS state
       setShowBooking(true);
       setBookIssue('CẦN CỨU HỘ KHẨN CẤP!');
       
       const now = new Date();
       // Set time to now in proper format for input datetime-local (YYYY-MM-DDTHH:mm)
       const nowStr = new Date(now.getTime() - (now.getTimezoneOffset() * 60000)).toISOString().slice(0, 16);
       setBookTime(nowStr);
    }
  }, [initialIsSOS]);

  const handleBookClick = () => {
    if (!currentUser) {
      if (window.confirm("Bạn cần đăng nhập để đặt lịch. Đăng nhập ngay?")) {
        onRequireLogin();
      }
      return;
    }
    setShowBooking(true);
  };

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    const totalEstimatedPrice = selectedServices.reduce((sum, s) => sum + s.price, 0);

    const booking = bookingService.create({
      shopId: shop.id,
      shopName: shop.name,
      userId: currentUser.id,
      userName: bookName,
      userPhone: bookPhone,
      selectedServices,
      issueDescription: bookIssue,
      time: bookTime,
      totalEstimatedPrice,
      isSOS: initialIsSOS
    });

    if (shop.ownerId) {
      notificationService.add(
        shop.ownerId,
        initialIsSOS ? '🚨 CỨU HỘ KHẨN CẤP' : 'Đặt lịch mới',
        initialIsSOS 
          ? `KHẨN CẤP: Khách ${bookName} cần cứu hộ tại vị trí của họ! SĐT: ${bookPhone}`
          : `Có khách hàng (${bookName}) vừa đặt lịch sửa xe tại ${shop.name}.`,
        initialIsSOS ? 'SOS' : 'BOOKING',
        booking.id
      );
    }

    setBookingStatus('success');
    setTimeout(() => {
      setBookingStatus('idle');
      setShowBooking(false);
      setBookName(currentUser.name);
      setBookPhone(currentUser.phone);
      if(!initialIsSOS) setBookIssue('');
      setSelectedServices([]);
      setSelectedOptionsMap({});
      if(initialIsSOS) onBack(); // Go back home if SOS
    }, 2000);
  };

  const toggleService = (service: ServiceItem, optionId?: string) => {
    // If selecting a base service (no option)
    if (!optionId) {
       // Check if already selected
       const exists = selectedServices.find(s => s.id === service.id && !s.name.includes('-'));
       if (exists) {
         setSelectedServices(prev => prev.filter(s => s.id !== service.id));
       } else {
         setSelectedServices(prev => [...prev, service]);
       }
    } else {
      // Logic for Services with Options
      const option = service.options?.find(o => o.id === optionId);
      if (!option) return;
      
      // Stock check logic
      if (option.stock !== undefined && option.stock <= 0) {
        alert("Sản phẩm này hiện đã hết hàng!");
        return;
      }

      // Update the UI state map
      const currentSelectedOptionId = selectedOptionsMap[service.id];
      
      if (currentSelectedOptionId === optionId) {
         const newMap = { ...selectedOptionsMap };
         delete newMap[service.id];
         setSelectedOptionsMap(newMap);
         setSelectedServices(prev => prev.filter(s => s.id !== service.id));
      } else {
         setSelectedOptionsMap(prev => ({ ...prev, [service.id]: optionId }));
         
         const virtualServiceItem: ServiceItem = {
           id: service.id,
           name: `${service.name} (${option.name})`,
           price: option.price
         };
         
         setSelectedServices(prev => {
            const filtered = prev.filter(s => s.id !== service.id);
            return [...filtered, virtualServiceItem];
         });
      }
    }
  };

  const estimatedTotal = selectedServices.reduce((sum, s) => sum + s.price, 0);

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      alert("Vui lòng đăng nhập để đánh giá!");
      return;
    }
    if (reviewRating === 0) {
      alert("Vui lòng chọn số sao!");
      return;
    }

    const newReview: Review = {
      id: Date.now().toString(),
      userId: currentUser.id,
      userName: currentUser.name,
      rating: reviewRating,
      comment: reviewComment,
      date: new Date().toLocaleDateString('vi-VN')
    };

    onAddReview(shop.id, newReview);
    setReviewComment('');
    setReviewRating(0);
  };

  const openGoogleMaps = () => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${shop.coordinates.latitude},${shop.coordinates.longitude}`;
    window.open(url, '_blank');
  };

  return (
    <div className="bg-gray-50 min-h-screen pb-20">
      {/* Header Image */}
      <div className="relative h-64 bg-gray-800">
        <img 
          src={shop.image || `https://picsum.photos/seed/${shop.id}/800/400`} 
          alt={shop.name}
          className="w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-transparent to-black/30"></div>
        <button 
          onClick={onBack}
          className="absolute top-4 left-4 p-2 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/30 transition"
        >
          <ChevronLeftIcon />
        </button>
        <div className="absolute bottom-0 left-0 w-full p-6 text-white bg-gradient-to-t from-gray-900/90 to-transparent">
          <h1 className="text-3xl font-bold shadow-black drop-shadow-md mb-2">{shop.name}</h1>
          <div className="flex items-center gap-4 text-sm font-medium">
             <div className="flex items-center bg-yellow-500/20 px-2 py-1 rounded backdrop-blur-sm border border-yellow-500/30">
               <StarIcon className="w-4 h-4 text-yellow-400 mr-1" fill="currentColor" />
               <span className="text-yellow-100">{shop.rating.toFixed(1)}</span>
               <span className="text-gray-300 ml-1">({shop.reviewCount} đánh giá)</span>
             </div>
             {shop.distance && (
               <span className="bg-white/20 px-2 py-1 rounded backdrop-blur-sm">
                 Cách bạn {shop.distance} km
               </span>
             )}
          </div>
        </div>
      </div>

      <div className="p-4 space-y-6 -mt-4 relative z-10">
        {/* Actions */}
        <div className="bg-white p-2 rounded-xl shadow-lg flex gap-2">
           <a 
             href={`tel:${shop.phone}`} 
             className="flex-1 bg-green-50 text-green-700 py-3 rounded-lg font-bold flex flex-col items-center justify-center gap-1 hover:bg-green-100 transition"
           >
             <PhoneIcon className="w-5 h-5"/>
             <span className="text-xs">Gọi Ngay</span>
           </a>
           
           <button 
             onClick={openGoogleMaps}
             className="flex-1 bg-blue-50 text-blue-700 py-3 rounded-lg font-bold flex flex-col items-center justify-center gap-1 hover:bg-blue-100 transition"
           >
             <DirectionIcon className="w-5 h-5"/>
             <span className="text-xs">Chỉ Đường</span>
           </button>

           <button 
             onClick={handleBookClick}
             className="flex-[1.5] bg-primary text-white py-3 rounded-lg font-bold flex flex-col items-center justify-center gap-1 hover:bg-orange-600 transition shadow-md shadow-orange-200"
           >
             <span className="text-lg leading-none">+</span>
             <span className="text-xs">Đặt Lịch</span>
           </button>
        </div>

        {/* Info */}
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-800 mb-3 text-lg border-b pb-2">Thông tin</h3>
          <p className="text-gray-600 text-sm mb-4 leading-relaxed">{shop.description}</p>
          
          <div className="mb-6">
            <h4 className="font-bold text-sm text-gray-800 uppercase tracking-wider mb-3 flex items-center">
              <span className="w-1 h-4 bg-primary mr-2 rounded"></span>
              Bảng Giá Dịch Vụ
            </h4>
            <div className="border border-gray-100 rounded-lg overflow-hidden divide-y divide-gray-100">
              {shop.services.map((s) => (
                <div key={s.id}>
                  {/* Service Row */}
                  <div className="flex justify-between items-center p-3 bg-white hover:bg-gray-50">
                    <span className="text-gray-700 font-medium text-sm">{s.name}</span>
                    <span className="font-bold text-primary text-sm">
                      {s.priceRange ? s.priceRange : (s.options && s.options.length > 0 ? 'Tùy chọn' : (s.price === 0 ? 'Liên hệ' : `${s.price.toLocaleString('vi-VN')} đ`))}
                    </span>
                  </div>
                  {/* Options List */}
                  {s.options && s.options.length > 0 && (
                    <div className="bg-gray-50 px-3 pb-2 text-xs text-gray-600">
                      {s.options.map((opt) => (
                        <div key={opt.id} className="flex justify-between items-center pl-4 py-1 border-l-2 border-gray-200">
                           <div className="flex flex-col">
                             <span>• {opt.name}</span>
                             {(opt.stock !== undefined && opt.stock <= 0) && <span className="text-[9px] text-red-500 font-bold bg-red-50 px-1 rounded w-fit">HẾT HÀNG</span>}
                           </div>
                           <span className="font-bold text-gray-800">{opt.price.toLocaleString()} đ</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100 text-sm text-gray-500 space-y-2">
             <p className="flex items-start gap-2">
               <MapPinIcon className="w-4 h-4 mt-0.5 text-gray-400"/> 
               <span>{shop.address}</span>
             </p>
             <p className="flex items-center gap-2">
               <CalendarIcon className="w-4 h-4 text-gray-400"/> 
               <span>Mở cửa: <span className="font-bold text-gray-800">{shop.openTime} - {shop.closeTime}</span></span>
             </p>
             <p className="flex items-center gap-2">
               <UserIcon className="w-4 h-4 text-gray-400"/> 
               <span>Chủ tiệm: <span className="text-gray-800 font-medium">{shop.ownerName}</span></span>
             </p>
          </div>
        </div>

        {/* Products */}
        {shop.products.length > 0 && (
          <div>
            <h3 className="font-bold text-lg mb-3 flex items-center">
              <span className="w-1 h-4 bg-primary mr-2 rounded"></span>
              Sản phẩm đang bán
            </h3>
            <div className="grid grid-cols-2 gap-4">
              {shop.products.map(product => (
                <div key={product.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition relative">
                  {product.stock <= 0 && (
                    <div className="absolute inset-0 bg-white/70 z-10 flex items-center justify-center">
                      <span className="bg-red-600 text-white text-xs font-bold px-2 py-1 rounded">HẾT HÀNG</span>
                    </div>
                  )}
                  <div className="h-32 w-full bg-gray-100 relative">
                     <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="p-3">
                    <h4 className="font-bold text-gray-800 text-sm truncate">{product.name}</h4>
                    <p className="text-primary font-bold text-sm mt-1">{product.price.toLocaleString('vi-VN')} đ</p>
                    <span className="text-[10px] text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full mt-2 inline-block">
                      {product.category === 'part' ? 'Phụ tùng' : 'Xe máy'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Reviews */}
        <div>
           <h3 className="font-bold text-lg mb-3 flex items-center">
              <span className="w-1 h-4 bg-primary mr-2 rounded"></span>
              Đánh giá ({shop.rating.toFixed(1)}/5)
           </h3>
           
           {/* Review Form */}
           <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-4">
             {currentUser ? (
               <form onSubmit={handleSubmitReview}>
                 {/* ... (Keep review form same) ... */}
                 <div className="flex items-center gap-2 mb-3">
                   <div className="text-sm font-medium text-gray-600">Chọn số sao:</div>
                   <div className="flex">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <StarIcon 
                          key={star} 
                          className={`w-6 h-6 cursor-pointer transition ${star <= reviewRating ? 'text-yellow-400 scale-110' : 'text-gray-300'}`} 
                          fill={star <= reviewRating ? 'currentColor' : 'none'}
                          onClick={() => setReviewRating(star)}
                      />
                    ))}
                   </div>
                 </div>
                 <textarea 
                   placeholder="Nhập nhận xét chi tiết của bạn..." 
                   className="w-full p-3 bg-gray-50 border-0 rounded-lg text-sm mb-3 focus:ring-2 focus:ring-primary"
                   rows={3}
                   value={reviewComment}
                   onChange={e => setReviewComment(e.target.value)}
                   required
                 />
                 <button type="submit" className="w-full text-sm bg-gray-900 text-white px-4 py-3 rounded-lg font-bold hover:bg-black transition">Gửi Đánh Giá</button>
               </form>
             ) : (
               <div className="text-center py-4 bg-gray-50 rounded-lg">
                 <p className="text-sm text-gray-500">Vui lòng đăng nhập để viết đánh giá.</p>
               </div>
             )}
           </div>

           {/* Review List */}
           <div className="space-y-3">
             {shop.reviews.length > 0 ? shop.reviews.map(review => (
               <div key={review.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                 {/* ... (Keep review list item same) ... */}
                 <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center text-xs font-bold text-orange-600 border border-orange-200">
                        {review.userName.charAt(0).toUpperCase()}
                      </div>
                      <div>
                         <span className="font-bold text-gray-900 text-sm block">{review.userName}</span>
                         <span className="text-xs text-gray-400 block">{review.date}</span>
                      </div>
                    </div>
                    <div className="flex bg-yellow-50 px-2 py-0.5 rounded-full border border-yellow-100">
                       {[...Array(5)].map((_, i) => (
                          <StarIcon key={i} className={`w-3 h-3 ${i < review.rating ? 'text-yellow-400' : 'text-gray-200'}`} fill={i < review.rating ? 'currentColor' : 'none'} />
                       ))}
                    </div>
                 </div>
                 <p className="text-sm text-gray-600 pl-10">{review.comment}</p>
               </div>
             )) : (
               <p className="text-gray-400 text-sm text-center py-4 italic">Chưa có đánh giá nào.</p>
             )}
           </div>
        </div>
      </div>

      {/* Booking Modal */}
      {showBooking && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-2xl p-6 relative animate-fade-in-up max-h-[90vh] overflow-y-auto">
            {bookingStatus === 'success' ? (
               <div className="text-center py-8">
                 <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
                   <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                 </div>
                 <h3 className="text-2xl font-bold text-gray-800 mb-2">{initialIsSOS ? 'Đã gửi tín hiệu SOS!' : 'Gửi yêu cầu thành công!'}</h3>
                 <p className="text-gray-500">{initialIsSOS ? 'Thợ sẽ liên hệ bạn ngay lập tức.' : `Thợ ${shop.ownerName} đã nhận được thông báo.`}</p>
               </div>
            ) : (
              <form onSubmit={handleBook}>
                <div className="flex items-center gap-2 mb-1">
                   {initialIsSOS && <SOSIcon className="text-red-600 animate-pulse w-6 h-6" />}
                   <h3 className={`text-xl font-bold ${initialIsSOS ? 'text-red-600' : 'text-primary'}`}>{initialIsSOS ? 'GỌI CỨU HỘ KHẨN CẤP' : 'Đặt Lịch Sửa Chữa'}</h3>
                </div>
                <p className="text-xs text-gray-500 mb-4">{initialIsSOS ? 'Thông tin này sẽ được gửi ưu tiên đến thợ.' : 'Điền thông tin bên dưới để đặt chỗ trước.'}</p>
                
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                     <div>
                       <label className="block text-xs font-bold text-gray-700 mb-1">Tên</label>
                       <input required value={bookName} onChange={e => setBookName(e.target.value)} className="w-full p-2.5 border border-gray-300 rounded-lg text-sm focus:ring-primary focus:border-primary" />
                     </div>
                     <div>
                       <label className="block text-xs font-bold text-gray-700 mb-1">SĐT</label>
                       <input required type="tel" value={bookPhone} onChange={e => setBookPhone(e.target.value)} className="w-full p-2.5 border border-gray-300 rounded-lg text-sm focus:ring-primary focus:border-primary" />
                     </div>
                  </div>
                  
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Thời gian dự kiến</label>
                    <input required type="datetime-local" value={bookTime} onChange={e => setBookTime(e.target.value)} className="w-full p-2.5 border border-gray-300 rounded-lg text-sm focus:ring-primary focus:border-primary" />
                  </div>

                  {/* Service Checklist with Options */}
                  <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                    <label className="block text-xs font-bold text-gray-700 mb-2">Chọn dịch vụ cần làm</label>
                    <div className="space-y-3 max-h-56 overflow-y-auto pr-1 scrollbar-thin">
                      {shop.services.map((service) => {
                        const hasOptions = service.options && service.options.length > 0;
                        const isSelected = selectedServices.some(s => s.id === service.id);

                        return (
                          <div key={service.id} className={`p-2 rounded border transition ${isSelected || selectedOptionsMap[service.id] ? 'bg-orange-50 border-orange-200' : 'bg-white border-gray-200'}`}>
                            {/* Service Header */}
                            <div className="flex items-center justify-between">
                               <div className="flex items-center">
                                 {!hasOptions && (
                                   <input 
                                     type="checkbox" 
                                     className="w-4 h-4 text-primary rounded border-gray-300 focus:ring-primary"
                                     checked={isSelected}
                                     onChange={() => toggleService(service)}
                                   />
                                 )}
                                 <span className={`ml-2 text-sm ${hasOptions ? 'font-bold text-gray-800' : 'text-gray-700'}`}>{service.name}</span>
                               </div>
                               {!hasOptions && (
                                  <span className="text-xs font-bold text-gray-500">
                                     {service.priceRange ? service.priceRange : (service.price === 0 ? '?' : `${service.price.toLocaleString()}đ`)}
                                  </span>
                               )}
                            </div>

                            {/* Options Radio List */}
                            {hasOptions && (
                              <div className="mt-2 ml-2 space-y-2 border-l-2 border-gray-200 pl-2">
                                {service.options!.map(opt => {
                                  const isOutOfStock = opt.stock !== undefined && opt.stock <= 0;
                                  return (
                                    <label key={opt.id} className={`flex items-center justify-between p-1 rounded ${isOutOfStock ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:bg-white/50'}`}>
                                      <div className="flex items-center">
                                        <input 
                                          type="radio" 
                                          name={`service-${service.id}`}
                                          className="w-3.5 h-3.5 text-primary border-gray-300 focus:ring-primary"
                                          checked={selectedOptionsMap[service.id] === opt.id}
                                          onChange={() => !isOutOfStock && toggleService(service, opt.id)}
                                          disabled={isOutOfStock}
                                        />
                                        <span className="ml-2 text-xs text-gray-600">{opt.name}</span>
                                        {isOutOfStock && <span className="ml-2 text-[8px] bg-red-100 text-red-600 px-1 rounded font-bold">Hết hàng</span>}
                                      </div>
                                      <span className="text-xs font-bold text-primary">{opt.price.toLocaleString()}đ</span>
                                    </label>
                                  )
                                })}
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                    {selectedServices.length > 0 && (
                      <div className="mt-2 text-right text-sm font-bold text-primary">
                        Tạm tính: {estimatedTotal.toLocaleString()} đ
                      </div>
                    )}
                  </div>

                  <div>
                     <label className="block text-xs font-bold text-gray-700 mb-1">Mô tả thêm (Tùy chọn)</label>
                     <textarea placeholder="VD: Xe không đề được, lủng bánh..." value={bookIssue} onChange={e => setBookIssue(e.target.value)} className="w-full p-2.5 border border-gray-300 rounded-lg text-sm focus:ring-primary focus:border-primary" rows={2} />
                  </div>
                </div>

                <div className="flex gap-3 mt-6">
                  <button type="button" onClick={() => setShowBooking(false)} className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-lg font-bold hover:bg-gray-200 transition">Hủy</button>
                  <button 
                    type="submit" 
                    className={`flex-[2] py-3 rounded-lg font-bold shadow-lg text-white transition ${initialIsSOS ? 'bg-red-600 hover:bg-red-700 shadow-red-500/30' : 'bg-primary hover:bg-orange-600 shadow-orange-500/30'}`}
                  >
                    {initialIsSOS ? 'GỬI YÊU CẦU GẤP' : 'Gửi Yêu Cầu'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ShopDetail;
