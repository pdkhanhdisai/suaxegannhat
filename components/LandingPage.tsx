import React, { useState } from 'react';
import { 
  WrenchIcon, 
  MapPinIcon, 
  ShieldCheckIcon, 
  ShoppingBagIcon, 
  ZapIcon,
  SearchIcon
} from './Icons';

interface Props {
  onScanComplete: () => void;
}

const LandingPage: React.FC<Props> = ({ onScanComplete }) => {
  const [isScanning, setIsScanning] = useState(false);

  const handleScan = () => {
    setIsScanning(true);
    // Simulate a scanning delay for effect
    setTimeout(() => {
      onScanComplete();
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-between relative overflow-hidden">
      
      {/* Mechanical Background Pattern */}
      <div className="absolute inset-0 z-0 opacity-5" 
           style={{ backgroundImage: 'radial-gradient(#374151 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
      </div>

      {/* Header Brand */}
      <div className="text-center mt-12 z-10 w-full px-6">
        <div className="flex flex-col items-center justify-center mb-4">
           <div className="p-4 bg-secondary rounded-xl shadow-lg border-b-4 border-primary transform -rotate-3">
             <WrenchIcon className="w-10 h-10 text-white" />
           </div>
        </div>
        <h1 className="text-3xl font-black text-secondary uppercase tracking-tighter mb-1">
          Sửa Xe <span className="text-primary">Gần Nhất</span>
        </h1>
        <p className="text-gray-500 font-medium text-sm border-t border-gray-200 pt-2 inline-block px-4">
          Kết nối thợ giỏi - Cứu hộ 24/7
        </p>
      </div>

      {/* Main Action: Mechanical Scan Button */}
      <div className="flex-1 flex flex-col items-center justify-center w-full z-10 my-6">
        <button 
          onClick={handleScan}
          disabled={isScanning}
          className="relative group focus:outline-none"
        >
          {/* Scanning Radar Effect */}
          {isScanning && (
            <>
              <div className="absolute inset-0 border-2 border-primary/40 rounded-full animate-ping-slow"></div>
              <div className="absolute -inset-8 border border-primary/20 rounded-full animate-ping-slow delay-150"></div>
              <div className="absolute inset-0 bg-gradient-to-t from-transparent via-primary/10 to-transparent animate-spin-slow rounded-full"></div>
            </>
          )}

          {/* Button Outer Ring (Bearing style) */}
          <div className={`w-48 h-48 rounded-full bg-gray-200 p-2 shadow-inner transition-transform duration-300 ${!isScanning && 'group-hover:scale-105'}`}>
             {/* Button Body */}
             <div className={`w-full h-full rounded-full border-4 ${isScanning ? 'border-primary bg-white' : 'border-gray-300 bg-gradient-to-b from-secondary to-gray-800'} shadow-xl flex flex-col items-center justify-center relative overflow-hidden`}>
                
                {/* Metallic Shine */}
                {!isScanning && <div className="absolute top-0 left-0 w-full h-1/2 bg-white/5 rounded-t-full"></div>}

                {isScanning ? (
                  <div className="text-primary font-bold flex flex-col items-center">
                    <SearchIcon className="w-8 h-8 mb-2 animate-bounce" />
                    <span className="text-sm uppercase tracking-widest animate-pulse">Đang quét...</span>
                  </div>
                ) : (
                  <>
                    <ZapIcon className="w-10 h-10 text-primary mb-1 drop-shadow-md" />
                    <span className="text-white font-black text-2xl tracking-wider">QUÉT</span>
                    <span className="text-gray-400 text-[10px] uppercase tracking-widest mt-1">Tìm thợ quanh đây</span>
                  </>
                )}
             </div>
          </div>
        </button>
      </div>

      {/* Features Grid - Industrial Card Style */}
      <div className="w-full bg-white z-10 rounded-t-3xl shadow-[0_-5px_20px_-5px_rgba(0,0,0,0.1)] p-6 pb-8 border-t border-gray-100">
        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center p-3 rounded-lg bg-gray-50 border border-gray-100 hover:border-primary/30 transition-colors">
            <div className="w-10 h-10 bg-blue-100 rounded flex items-center justify-center mr-3 text-blue-600 shadow-sm">
              <MapPinIcon className="w-5 h-5" />
            </div>
            <div className="text-left">
              <span className="text-xs font-bold text-gray-900 block uppercase">Gần nhất</span>
              <span className="text-[10px] text-gray-500">Định vị GPS</span>
            </div>
          </div>

          <div className="flex items-center p-3 rounded-lg bg-gray-50 border border-gray-100 hover:border-primary/30 transition-colors">
            <div className="w-10 h-10 bg-orange-100 rounded flex items-center justify-center mr-3 text-orange-600 shadow-sm">
              <ShieldCheckIcon className="w-5 h-5" />
            </div>
            <div className="text-left">
              <span className="text-xs font-bold text-gray-900 block uppercase">Uy tín</span>
              <span className="text-[10px] text-gray-500">Đánh giá thật</span>
            </div>
          </div>

          <div className="flex items-center p-3 rounded-lg bg-gray-50 border border-gray-100 hover:border-primary/30 transition-colors">
            <div className="w-10 h-10 bg-green-100 rounded flex items-center justify-center mr-3 text-green-600 shadow-sm">
              <ShoppingBagIcon className="w-5 h-5" />
            </div>
            <div className="text-left">
              <span className="text-xs font-bold text-gray-900 block uppercase">Phụ tùng</span>
              <span className="text-[10px] text-gray-500">Chợ mua bán</span>
            </div>
          </div>

          <div className="flex items-center p-3 rounded-lg bg-gray-50 border border-gray-100 hover:border-primary/30 transition-colors">
            <div className="w-10 h-10 bg-yellow-100 rounded flex items-center justify-center mr-3 text-yellow-600 shadow-sm">
              <ZapIcon className="w-5 h-5" />
            </div>
            <div className="text-left">
              <span className="text-xs font-bold text-gray-900 block uppercase">AI Tìm</span>
              <span className="text-[10px] text-gray-500">Đoán bệnh xe</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;