
import React, { useState } from 'react';
import { User } from '../types';
import { authService } from '../services/authService';
import { ChevronLeftIcon, WrenchIcon, UserIcon } from './Icons';

interface Props {
  onLogin: (user: User) => void;
  onBack: () => void;
}

const Login: React.FC<Props> = ({ onLogin, onBack }) => {
  const [mode, setMode] = useState<'LOGIN' | 'REGISTER'>('LOGIN');
  
  // Form State
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'customer' | 'mechanic'>('customer');
  
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const resetForm = () => {
    setError('');
    setSuccessMsg('');
    setPassword('');
  };

  const handleSwitchMode = (newMode: 'LOGIN' | 'REGISTER') => {
    setMode(newMode);
    resetForm();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    // Basic Validation
    if (phone.length < 9) {
      setError('Số điện thoại không hợp lệ.');
      return;
    }
    if (password.length < 6) {
      setError('Mật khẩu phải từ 6 ký tự.');
      return;
    }

    if (mode === 'REGISTER') {
      if (!name) {
        setError('Vui lòng nhập tên hiển thị.');
        return;
      }
      const res = authService.register(name, phone, password, role);
      if (res.success && res.user) {
        setSuccessMsg(res.message);
        // Delay to show success message before logging in
        setTimeout(() => {
          onLogin(res.user!);
        }, 1000);
      } else {
        setError(res.message);
      }
    } else {
      // LOGIN
      const res = authService.login(phone, password);
      if (res.success && res.user) {
        onLogin(res.user);
      } else {
        setError(res.message);
      }
    }
  };

  return (
    <div className="p-4 bg-white min-h-screen flex flex-col items-center justify-center relative">
      <button onClick={onBack} className="absolute top-4 left-4 flex items-center text-gray-600 hover:text-primary transition-colors font-medium">
        <ChevronLeftIcon className="w-5 h-5 mr-1" /> Quay lại
      </button>

      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
           <div className="inline-block p-3 bg-gray-900 rounded-lg mb-4 shadow-lg">
             <WrenchIcon className="w-8 h-8 text-white" />
           </div>
           <h2 className="text-2xl font-black text-gray-900 mb-1 uppercase tracking-tight">
             {mode === 'LOGIN' ? 'Đăng nhập' : 'Đăng ký thành viên'}
           </h2>
           <p className="text-gray-500 text-sm font-medium">
             {mode === 'LOGIN' ? 'Quản lý xe và đặt lịch thợ nhanh chóng.' : 'Tham gia cộng đồng Sửa xe gần nhất.'}
           </p>
        </div>

        {/* Tabs */}
        <div className="flex mb-6 bg-gray-100 rounded p-1 border border-gray-200">
          <button 
            onClick={() => handleSwitchMode('LOGIN')}
            className={`flex-1 py-2 text-sm font-bold rounded transition-all ${mode === 'LOGIN' ? 'bg-white text-gray-900 shadow-sm border border-gray-200' : 'text-gray-500 hover:text-gray-700'}`}
          >
            Đăng Nhập
          </button>
          <button 
            onClick={() => handleSwitchMode('REGISTER')}
            className={`flex-1 py-2 text-sm font-bold rounded transition-all ${mode === 'REGISTER' ? 'bg-white text-gray-900 shadow-sm border border-gray-200' : 'text-gray-500 hover:text-gray-700'}`}
          >
            Đăng Ký
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Role Selection (Only for Register) */}
          {mode === 'REGISTER' && (
            <div className="flex gap-4 mb-4">
              <button
                type="button"
                onClick={() => setRole('customer')}
                className={`flex-1 p-3 rounded-lg border-2 flex flex-col items-center transition-all ${
                  role === 'customer' 
                  ? 'border-primary bg-orange-50 text-primary' 
                  : 'border-gray-200 text-gray-500 hover:border-gray-300'
                }`}
              >
                <UserIcon className="w-6 h-6 mb-1" />
                <span className="font-bold text-xs uppercase">Khách hàng</span>
              </button>
              <button
                type="button"
                onClick={() => setRole('mechanic')}
                className={`flex-1 p-3 rounded-lg border-2 flex flex-col items-center transition-all ${
                  role === 'mechanic' 
                  ? 'border-primary bg-orange-50 text-primary' 
                  : 'border-gray-200 text-gray-500 hover:border-gray-300'
                }`}
              >
                <WrenchIcon className="w-6 h-6 mb-1" />
                <span className="font-bold text-xs uppercase">Thợ sửa xe</span>
              </button>
            </div>
          )}

          {mode === 'REGISTER' && (
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1 uppercase">Tên hiển thị</label>
              <input 
                required 
                type="text" 
                value={name} 
                onChange={e => setName(e.target.value)}
                className="w-full rounded-lg border-gray-300 border p-3 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                placeholder="VD: Nguyễn Văn A"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1 uppercase">Số điện thoại</label>
            <input 
              required 
              type="tel" 
              value={phone} 
              onChange={e => setPhone(e.target.value)}
              className="w-full rounded-lg border-gray-300 border p-3 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              placeholder="VD: 0901234567"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1 uppercase">Mật khẩu</label>
            <input 
              required 
              type="password" 
              value={password} 
              onChange={e => setPassword(e.target.value)}
              className="w-full rounded-lg border-gray-300 border p-3 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              placeholder="Ít nhất 6 ký tự"
            />
          </div>

          {error && <p className="text-red-500 text-xs font-bold text-center bg-red-50 p-2 rounded">{error}</p>}
          {successMsg && <p className="text-green-600 text-xs font-bold text-center bg-green-50 p-2 rounded">{successMsg}</p>}

          <button 
            type="submit" 
            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-md text-sm font-bold text-white bg-primary hover:bg-orange-700 transition-colors mt-6 uppercase tracking-wider"
          >
            {mode === 'LOGIN' ? 'Đăng Nhập' : 'Tạo Tài Khoản'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
