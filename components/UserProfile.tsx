
import React, { useState, useEffect } from 'react';
import { User, Booking } from '../types';
import { ChevronLeftIcon, WrenchIcon, AlertIcon, CheckIcon } from './Icons';
import { bookingService } from '../services/bookingService';

interface Props {
  user: User;
  onUpdate: (user: User) => void;
  onBack: () => void;
}

const UserProfile: React.FC<Props> = ({ user, onUpdate, onBack }) => {
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [password, setPassword] = useState(''); 
  const [lastOilChange, setLastOilChange] = useState<string | null>(null);
  const [nextOilChange, setNextOilChange] = useState<string | null>(null);

  useEffect(() => {
    // Maintenance Logic: Find last completed booking with "nhớt" (oil)
    const bookings = bookingService.getBookingsForUser(user.id);
    const oilBookings = bookings
      .filter(b => b.status === 'COMPLETED' && b.selectedServices.some(s => s.name.toLowerCase().includes('nhớt')))
      .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());

    if (oilBookings.length > 0) {
       const lastDate = new Date(oilBookings[0].time);
       setLastOilChange(lastDate.toLocaleDateString('vi-VN'));
       
       // Assume oil change every 30 days
       const nextDate = new Date(lastDate);
       nextDate.setDate(lastDate.getDate() + 30);
       setNextOilChange(nextDate.toLocaleDateString('vi-VN'));
    }
  }, [user]);
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedUser: User = {
      ...user,
      name,
      phone,
      password: password ? btoa(password) : user.password 
    };
    onUpdate(updatedUser);
    alert('Cập nhật hồ sơ thành công!');
  };

  const isMaintenanceDue = nextOilChange ? new Date() > new Date(nextOilChange.split('/').reverse().join('-')) : false;

  return (
    <div className="bg-white min-h-screen p-4">
      <button onClick={onBack} className="flex items-center text-gray-600 mb-6">
         <ChevronLeftIcon className="w-5 h-5 mr-1"/> Quay lại
      </button>

      <h1 className="text-2xl font-bold text-gray-900 mb-6">Hồ sơ cá nhân</h1>

      {/* Maintenance Tracker Card */}
      <div className="bg-gray-50 rounded-xl p-4 border border-gray-200 mb-6 shadow-sm">
         <div className="flex items-center mb-3">
            <div className="bg-blue-100 p-2 rounded-full mr-3 text-blue-600">
               <WrenchIcon className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-gray-800">Sổ Bảo Dưỡng Xe</h3>
         </div>
         
         {lastOilChange ? (
           <div className="space-y-3">
              <div className="flex justify-between text-sm">
                 <span className="text-gray-500">Thay nhớt lần cuối:</span>
                 <span className="font-bold text-gray-800">{lastOilChange}</span>
              </div>
              <div className="flex justify-between text-sm">
                 <span className="text-gray-500">Dự kiến thay tiếp:</span>
                 <span className={`font-bold ${isMaintenanceDue ? 'text-red-600' : 'text-green-600'}`}>
                    {nextOilChange}
                 </span>
              </div>
              
              {isMaintenanceDue ? (
                 <div className="flex items-center bg-red-50 p-2 rounded text-red-700 text-xs font-bold mt-2">
                    <AlertIcon className="w-4 h-4 mr-2" />
                    Đã đến hạn bảo dưỡng xe của bạn!
                 </div>
              ) : (
                 <div className="flex items-center bg-green-50 p-2 rounded text-green-700 text-xs font-bold mt-2">
                    <CheckIcon className="w-4 h-4 mr-2" />
                    Xe đang trong tình trạng tốt.
                 </div>
              )}
           </div>
         ) : (
           <p className="text-sm text-gray-400 italic text-center py-2">Chưa có lịch sử bảo dưỡng.</p>
         )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
           <label className="block text-sm font-bold text-gray-700 mb-1">Tên hiển thị</label>
           <input required value={name} onChange={e => setName(e.target.value)} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary" />
        </div>
        
        <div>
           <label className="block text-sm font-bold text-gray-700 mb-1">Số điện thoại</label>
           <input required value={phone} onChange={e => setPhone(e.target.value)} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary" />
        </div>

        <div>
           <label className="block text-sm font-bold text-gray-700 mb-1">Mật khẩu mới (Để trống nếu không đổi)</label>
           <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary" placeholder="********" />
        </div>

        <div className="pt-4">
          <button type="submit" className="w-full py-3 bg-gray-900 text-white font-bold rounded-xl shadow-lg hover:bg-black transition">Lưu thay đổi</button>
        </div>
      </form>
    </div>
  );
};

export default UserProfile;
