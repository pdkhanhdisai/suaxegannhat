import React, { useState, useEffect } from 'react';
import { User, Booking, BookingStatus } from '../types';
import { bookingService } from '../services/bookingService';
import { ChevronLeftIcon, CalendarIcon } from './Icons';

interface Props {
  user: User;
  onBack: () => void;
}

const UserBookings: React.FC<Props> = ({ user, onBack }) => {
  const [bookings, setBookings] = useState<Booking[]>([]);

  useEffect(() => {
    const data = bookingService.getBookingsForUser(user.id);
    // Sort new to old
    data.sort((a, b) => new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime());
    setBookings(data);
  }, [user]);

  const handleCancel = (id: string) => {
    if (window.confirm("Bạn có chắc chắn muốn hủy lịch này?")) {
      const success = bookingService.updateStatus(id, BookingStatus.CANCELLED);
      if (success) {
        setBookings(prev => prev.map(b => b.id === id ? { ...b, status: BookingStatus.CANCELLED } : b));
      }
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen pb-20">
      <div className="bg-white p-4 shadow-sm sticky top-0 flex items-center mb-4">
        <button onClick={onBack} className="text-gray-600 mr-2">
           <ChevronLeftIcon className="w-6 h-6"/>
        </button>
        <h1 className="text-xl font-bold">Lịch đặt của tôi</h1>
      </div>

      <div className="px-4 space-y-4">
        {bookings.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-gray-400">
            <CalendarIcon className="w-12 h-12 mb-2 opacity-50"/>
            <p>Bạn chưa đặt lịch sửa xe nào.</p>
          </div>
        ) : (
          bookings.map(booking => (
            <div key={booking.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
              <div className="flex justify-between mb-2">
                <span className="font-bold text-lg text-primary">{booking.shopName}</span>
                <span className={`text-[10px] px-2 py-1 rounded font-bold h-fit ${
                    booking.status === BookingStatus.PENDING ? 'bg-yellow-100 text-yellow-700' :
                    booking.status === BookingStatus.CONFIRMED ? 'bg-blue-100 text-blue-700' :
                    booking.status === BookingStatus.COMPLETED ? 'bg-green-100 text-green-700' :
                    'bg-gray-100 text-gray-600'
                }`}>
                  {booking.status === BookingStatus.PENDING ? 'Chờ duyệt' :
                    booking.status === BookingStatus.CONFIRMED ? 'Đã nhận' :
                    booking.status === BookingStatus.COMPLETED ? 'Hoàn thành' :
                    booking.status === BookingStatus.CANCELLED ? 'Đã hủy' : 'Bị từ chối'}
                </span>
              </div>
              
              <div className="text-sm text-gray-600 space-y-1">
                <p>Thời gian hẹn: {new Date(booking.time).toLocaleString('vi-VN')}</p>
                <p>Vấn đề: {booking.issueDescription}</p>
                {booking.selectedServices.length > 0 && (
                   <p>Dịch vụ: {booking.selectedServices.map(s => s.name).join(', ')}</p>
                )}
                <p className="font-bold text-gray-800">Chi phí dự kiến: {booking.totalEstimatedPrice.toLocaleString()}đ</p>
              </div>

              {booking.status === BookingStatus.PENDING && (
                <button 
                  onClick={() => handleCancel(booking.id)}
                  className="mt-3 w-full py-2 border border-red-200 text-red-500 rounded-lg text-sm font-bold hover:bg-red-50"
                >
                  Hủy lịch
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default UserBookings;