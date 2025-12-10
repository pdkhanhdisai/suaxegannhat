
import React, { useState, useEffect, useMemo } from 'react';
import { Shop, Coordinates, ViewState, User, Review } from './types';
import { INITIAL_SHOPS } from './constants';
import { calculateDistance } from './services/geoService';
import { analyzeSearchQuery } from './services/geminiService';
import { authService } from './services/authService';
import { notificationService } from './services/notificationService';
import { MapPinIcon, SearchIcon, PlusCircleIcon, WrenchIcon, StarIcon, UserIcon, LogoutIcon, BellIcon, CalendarIcon, EditIcon, SOSIcon } from './components/Icons';
import RegisterShop from './components/RegisterShop';
import ShopDetail from './components/ShopDetail';
import LandingPage from './components/LandingPage';
import Login from './components/Login';
import ShopManager from './components/ShopManager';
import UserProfile from './components/UserProfile';
import UserBookings from './components/UserBookings';

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>(ViewState.INTRO);
  const [userLocation, setUserLocation] = useState<Coordinates | null>(null);
  const [shops, setShops] = useState<Shop[]>(INITIAL_SHOPS);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTags, setActiveTags] = useState<string[]>([]);
  const [selectedShop, setSelectedShop] = useState<Shop | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [sortBy, setSortBy] = useState<'distance' | 'rating'>('distance');
  const [isSOSMode, setIsSOSMode] = useState(false); // Flag passed to ShopDetail
  const [isSOSScanning, setIsSOSScanning] = useState(false); // UI state for SOS scan
  
  // Auth & Notifs
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [unreadNotifs, setUnreadNotifs] = useState(0);

  // Initialize Auth & Location
  useEffect(() => {
    // Check for persisted user
    const savedUser = authService.getCurrentUser();
    if (savedUser) {
      setCurrentUser(savedUser);
    }

    // Get Location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const userCoords = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          };
          setUserLocation(userCoords);
        },
        (error) => {
          console.error("Error getting location:", error.message);
          setUserLocation({ latitude: 10.760, longitude: 106.600 });
        }
      );
    } else {
       setUserLocation({ latitude: 10.760, longitude: 106.600 });
    }
  }, []);

  // Poll for notifications if user is logged in
  useEffect(() => {
    if (currentUser) {
      const interval = setInterval(() => {
        setUnreadNotifs(notificationService.getUnreadCount(currentUser.id));
      }, 5000);
      setUnreadNotifs(notificationService.getUnreadCount(currentUser.id));
      return () => clearInterval(interval);
    }
  }, [currentUser]);

  // Handle Smart Search
  const handleSmartSearch = async () => {
    if (!searchQuery.trim()) {
      setActiveTags([]);
      return;
    }
    
    setIsSearching(true);
    const tags = await analyzeSearchQuery(searchQuery);
    setActiveTags(tags);
    setIsSearching(false);
  };

  const checkIsShopOpen = (openTime: string, closeTime: string): boolean => {
    if (!openTime || !closeTime) return true; // Default to open if not specified
    
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    
    const [openH, openM] = openTime.split(':').map(Number);
    const [closeH, closeM] = closeTime.split(':').map(Number);
    const startMinutes = openH * 60 + openM;
    const endMinutes = closeH * 60 + closeM;

    // Handle overnight shifts (e.g. 20:00 to 06:00)
    if (endMinutes < startMinutes) {
      return currentMinutes >= startMinutes || currentMinutes <= endMinutes;
    }

    return currentMinutes >= startMinutes && currentMinutes <= endMinutes;
  };

  // Filter and Sort Shops
  const filteredShops = useMemo(() => {
    let filtered = [...shops];

    // Calculate dynamic open status first
    filtered = filtered.map(shop => ({
      ...shop,
      isOpen: checkIsShopOpen(shop.openTime, shop.closeTime)
    }));

    // Filter by Open Status (Requirement: Only display active shops)
    filtered = filtered.filter(shop => shop.isOpen);

    if (userLocation) {
      filtered = filtered.map(shop => ({
        ...shop,
        distance: calculateDistance(userLocation, shop.coordinates)
      }));
    }

    if (searchQuery.trim()) {
      const queryLower = searchQuery.toLowerCase().trim();
      
      filtered = filtered.filter(shop => {
        const matchesName = shop.name.toLowerCase().includes(queryLower);
        const matchesAddress = shop.address.toLowerCase().includes(queryLower);
        
        // Updated service matching for object structure
        const matchesServiceDirect = shop.services.some(s => 
          s.name.toLowerCase().includes(queryLower) || queryLower.includes(s.name.toLowerCase())
        );

        const matchesProductDirect = shop.products.some(p => 
          p.name.toLowerCase().includes(queryLower)
        );

        let matchesTags = false;
        if (activeTags.length > 0) {
          matchesTags = shop.services.some(s => 
            activeTags.some(tag => {
              const tagLower = tag.toLowerCase();
              const serviceLower = s.name.toLowerCase();
              return serviceLower.includes(tagLower) || tagLower.includes(serviceLower);
            })
          );
          
          if (activeTags.includes('mua bán') && shop.products.length > 0) {
            matchesTags = true;
          }
        }
        
        return matchesName || matchesAddress || matchesServiceDirect || matchesProductDirect || matchesTags;
      });
    }

    return filtered.sort((a, b) => {
      if (sortBy === 'distance') {
        const distA = a.distance ?? 9999;
        const distB = b.distance ?? 9999;
        const distDiff = distA - distB;
        if (Math.abs(distDiff) < 0.1) {
            return b.rating - a.rating;
        }
        return distDiff;
      } else {
        return b.rating - a.rating;
      }
    });
  }, [shops, userLocation, activeTags, sortBy, searchQuery]);

  const handleRegisterShop = (newShop: Shop) => {
    setShops(prev => [newShop, ...prev]);
    setView(ViewState.HOME);
  };

  const handleUpdateShop = (updatedShop: Shop) => {
    setShops(prev => prev.map(s => s.id === updatedShop.id ? updatedShop : s));
  };

  const openShopDetail = (shop: Shop, isSOS: boolean = false) => {
    setSelectedShop(shop);
    setIsSOSMode(isSOS);
    setView(ViewState.DETAIL);
  };

  const handleSOSClick = () => {
    // Logic: Find nearest shop with "cứu hộ" or just nearest open shop
    if (!filteredShops.length) {
      alert("Không tìm thấy cửa hàng nào đang mở gần đây!");
      return;
    }
    
    // Start Visual Scanning Effect
    setIsSOSScanning(true);

    // Simulate finding the best shop delay
    setTimeout(() => {
        setIsSOSScanning(false);
        
        // Sort by distance
        const sortedByDistance = [...filteredShops].sort((a,b) => (a.distance || 999) - (b.distance || 999));
        
        // Prefer shops with "cứu hộ" service
        const rescueShop = sortedByDistance.find(s => s.services.some(serv => serv.name.toLowerCase().includes('cứu hộ')));
        
        const targetShop = rescueShop || sortedByDistance[0];
        
        if (targetShop) {
           // Auto trigger - no confirmation needed for SOS to improve UX
           openShopDetail(targetShop, true);
        }
    }, 1500);
  };

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    setView(ViewState.HOME);
  };

  const handleLogout = () => {
    authService.logout();
    setCurrentUser(null);
    setView(ViewState.INTRO);
  };

  const handleProfileUpdate = (updatedUser: User) => {
    setCurrentUser(updatedUser);
    localStorage.setItem('fixgo_current_user', JSON.stringify(updatedUser));
  };

  const handleAddReview = (shopId: string, review: Review) => {
    setShops(prev => prev.map(s => {
      if (s.id === shopId) {
        const newReviews = [review, ...s.reviews];
        const newCount = s.reviewCount + 1;
        const currentTotal = s.rating * s.reviewCount;
        const newRating = (currentTotal + review.rating) / newCount;
        
        const updatedShop = {
          ...s,
          reviews: newReviews,
          reviewCount: newCount,
          rating: Number(newRating.toFixed(1))
        };
        setSelectedShop(updatedShop);
        return updatedShop;
      }
      return s;
    }));
  };

  // --- Views ---

  if (view === ViewState.INTRO) {
    return <LandingPage onScanComplete={() => setView(ViewState.HOME)} />;
  }

  if (view === ViewState.LOGIN) {
    return <Login onLogin={handleLogin} onBack={() => setView(ViewState.HOME)} />;
  }

  if (view === ViewState.REGISTER) {
    return <RegisterShop user={currentUser} userLocation={userLocation} onRegister={handleRegisterShop} onCancel={() => setView(ViewState.HOME)} />;
  }

  if (view === ViewState.DETAIL && selectedShop) {
    return (
      <ShopDetail 
        shop={selectedShop} 
        currentUser={currentUser} 
        onBack={() => { setView(ViewState.HOME); setIsSOSMode(false); }} 
        onAddReview={handleAddReview} 
        onRequireLogin={() => setView(ViewState.LOGIN)}
        initialIsSOS={isSOSMode}
      />
    );
  }

  if (view === ViewState.SHOP_MANAGER && currentUser) {
    return <ShopManager user={currentUser} shop={shops.find(s => s.ownerId === currentUser.id)} onUpdateShop={handleUpdateShop} onBack={() => setView(ViewState.HOME)} />;
  }

  if (view === ViewState.PROFILE && currentUser) {
    return <UserProfile user={currentUser} onUpdate={handleProfileUpdate} onBack={() => setView(ViewState.HOME)} />;
  }

  if (view === ViewState.MY_BOOKINGS && currentUser) {
    return <UserBookings user={currentUser} onBack={() => setView(ViewState.HOME)} />;
  }

  return (
    <div className="bg-gray-100 min-h-screen pb-20 max-w-md mx-auto relative">
      {/* SOS Scanning Overlay */}
      {isSOSScanning && (
        <div className="fixed inset-0 z-50 bg-black/80 flex flex-col items-center justify-center text-white backdrop-blur-sm">
           <div className="relative mb-4">
              <div className="w-24 h-24 rounded-full border-4 border-red-500 animate-ping absolute inset-0"></div>
              <div className="w-24 h-24 rounded-full bg-red-600 flex items-center justify-center animate-pulse">
                 <SOSIcon className="w-12 h-12" />
              </div>
           </div>
           <h2 className="text-xl font-bold uppercase tracking-widest animate-pulse">Đang tìm cứu hộ...</h2>
           <p className="text-gray-300 text-sm mt-2">Vui lòng đợi giây lát</p>
        </div>
      )}

      {/* Top Bar - Mechanical Style */}
      <header className="bg-secondary text-white p-4 shadow-md sticky top-0 z-20 rounded-b-xl border-b-2 border-primary">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center font-black text-lg cursor-pointer uppercase tracking-tight" onClick={() => setView(ViewState.INTRO)}>
             <div className="bg-primary p-1 rounded mr-2 text-white">
               <WrenchIcon className="w-4 h-4" />
             </div>
             Sửa xe <span className="text-primary ml-1">Gần Nhất</span>
          </div>
          <div className="flex gap-2">
            {!currentUser ? (
              <button 
                onClick={() => setView(ViewState.LOGIN)}
                className="text-xs text-secondary bg-white px-3 py-1.5 rounded font-bold hover:bg-gray-200"
              >
                Đăng nhập
              </button>
            ) : (
              <div className="flex items-center gap-3">
                 {/* Mechanic Actions */}
                 {currentUser.role === 'mechanic' && (
                    <button 
                      onClick={() => setView(ViewState.SHOP_MANAGER)}
                      className="relative p-2 text-gray-400 hover:text-white transition"
                      title="Quản lý tiệm"
                    >
                       <BellIcon className="w-6 h-6" />
                       {unreadNotifs > 0 && (
                         <span className="absolute top-0 right-0 bg-primary text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold border border-secondary">
                           {unreadNotifs}
                         </span>
                       )}
                    </button>
                 )}

                 {/* Customer Actions */}
                 {currentUser.role === 'customer' && (
                   <button 
                      onClick={() => setView(ViewState.MY_BOOKINGS)}
                      className="p-2 text-gray-400 hover:text-white transition"
                      title="Lịch đặt"
                   >
                     <CalendarIcon className="w-6 h-6" />
                   </button>
                 )}

                 {/* User Menu */}
                 <div className="group relative">
                    <button className="flex items-center text-xs font-bold text-secondary bg-metallic px-3 py-1.5 rounded border border-gray-400">
                      <UserIcon className="w-3 h-3 mr-1" />
                      <span className="max-w-[80px] truncate">{currentUser.name}</span>
                    </button>
                    {/* Dropdown */}
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded shadow-xl border border-gray-200 hidden group-hover:block z-50 overflow-hidden text-gray-800">
                       <button onClick={() => setView(ViewState.PROFILE)} className="w-full text-left px-4 py-3 text-sm hover:bg-gray-50 flex items-center">
                         <EditIcon className="w-4 h-4 mr-2"/> Hồ sơ & Bảo Dưỡng
                       </button>
                       <button onClick={handleLogout} className="w-full text-left px-4 py-3 text-sm hover:bg-red-50 text-red-600 flex items-center border-t">
                         <LogoutIcon className="w-4 h-4 mr-2"/> Đăng xuất
                       </button>
                    </div>
                 </div>
              </div>
            )}
            
            {/* Conditional Register Button */}
            {(!currentUser || (currentUser.role === 'mechanic' && !shops.find(s => s.ownerId === currentUser.id))) && (
              <button 
                onClick={() => currentUser?.role === 'mechanic' ? setView(ViewState.REGISTER) : setView(ViewState.LOGIN)}
                className="text-xs bg-primary text-white px-3 py-1.5 rounded font-bold flex items-center shadow-lg hover:bg-orange-700"
              >
                <PlusCircleIcon className="w-3 h-3 mr-1" /> Mở Tiệm
              </button>
            )}
          </div>
        </div>

        {/* Smart Search Bar - Industrial Look */}
        <div className="relative">
          <input 
            type="text" 
            placeholder="Bạn đang gặp vấn đề gì? (VD: xe lủng bánh)" 
            className="w-full pl-10 pr-12 py-3 bg-gray-800 text-white placeholder-gray-500 rounded-lg border border-gray-700 focus:ring-1 focus:ring-primary focus:border-primary transition-all text-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSmartSearch()}
          />
          <SearchIcon className="absolute left-3 top-3.5 text-gray-500 w-5 h-5" />
          <button 
             onClick={handleSmartSearch}
             disabled={isSearching}
             className="absolute right-1.5 top-1.5 bg-primary text-white p-1.5 rounded text-xs font-bold px-3 hover:bg-orange-700 transition uppercase tracking-wide"
          >
            {isSearching ? '...' : 'Tìm'}
          </button>
        </div>

        {/* AI Analysis Result Tags */}
        {activeTags.length > 0 && (
          <div className="flex gap-2 mt-3 overflow-x-auto pb-1 scrollbar-hide">
            <span className="text-xs text-gray-400 flex-shrink-0 py-1 flex items-center">
              <span className="w-2 h-2 bg-green-500 rounded-full mr-1 animate-pulse"></span>
              Gợi ý AI:
            </span>
            {activeTags.map(tag => (
              <span key={tag} className="px-2 py-1 bg-gray-700 text-gray-200 text-xs rounded border border-gray-600 whitespace-nowrap font-medium">
                {tag}
              </span>
            ))}
            <button onClick={() => { setActiveTags([]); setSearchQuery(''); }} className="text-xs text-gray-500 underline ml-2 whitespace-nowrap self-center hover:text-white">Xóa</button>
          </div>
        )}
      </header>

      {/* Controls */}
      <div className="px-4 py-3 flex justify-between items-center text-sm text-gray-600 bg-gray-100 z-10 sticky top-[138px] border-b border-gray-200">
        <p className="text-xs font-medium uppercase tracking-tight text-gray-500">Tìm thấy <span className="font-bold text-secondary">{filteredShops.length}</span> tiệm mở cửa</p>
        <div className="flex items-center gap-1 bg-white px-2 py-1 rounded border border-gray-200">
          <span className="text-xs text-gray-400">Xếp theo:</span>
          <select 
            value={sortBy} 
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-transparent border-none font-bold text-gray-800 focus:ring-0 text-right cursor-pointer text-xs py-0 pl-1 pr-6"
          >
            <option value="distance">Gần nhất</option>
            <option value="rating">Đánh giá tốt</option>
          </select>
        </div>
      </div>

      {/* List - Card Style Update */}
      <main className="px-4 space-y-4 pt-4">
        {filteredShops.map((shop) => (
          <div 
            key={shop.id} 
            onClick={() => openShopDetail(shop)}
            className="bg-white p-3 rounded-lg shadow-sm border border-gray-200 hover:border-primary/50 transition cursor-pointer relative overflow-hidden group active:bg-gray-50"
          >
            <div className="flex gap-3">
              <div className="w-24 h-24 bg-gray-200 rounded-lg flex-shrink-0 overflow-hidden relative border border-gray-300">
                <img src={shop.image || `https://picsum.photos/seed/${shop.id}/200/200`} alt="Shop" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                {shop.isOpen && <span className="absolute top-0 left-0 bg-green-600 text-white text-[9px] px-1.5 py-0.5 font-bold uppercase tracking-wider rounded-br">Mở cửa</span>}
              </div>
              <div className="flex-1 flex flex-col justify-between">
                <div>
                   <div className="flex justify-between items-start">
                      <h3 className="font-bold text-gray-900 line-clamp-1 text-base uppercase tracking-tight">{shop.name}</h3>
                   </div>
                   <p className="text-xs text-gray-500 line-clamp-1 mt-0.5 flex items-center">
                      <MapPinIcon className="w-3 h-3 inline mr-1 text-gray-400"/>
                      {shop.address}
                   </p>
                </div>
                
                <div className="flex flex-wrap gap-1 my-1.5">
                  {shop.services.slice(0, 2).map(service => (
                    <span key={service.name} className="text-[10px] px-1.5 py-0.5 bg-gray-100 text-gray-600 rounded border border-gray-200 font-medium">
                      {service.name}
                    </span>
                  ))}
                  {shop.services.length > 2 && <span className="text-[10px] text-gray-400 flex items-center px-1">+{shop.services.length - 2}</span>}
                </div>

                <div className="flex justify-between items-end">
                    <div className="flex items-center text-xs text-gray-500 bg-gray-50 px-2 py-1 rounded border border-gray-100">
                      <StarIcon className="w-3 h-3 text-yellow-500 mr-1" fill="currentColor" />
                      <span className="font-bold text-gray-900 mr-1">{shop.rating.toFixed(1)}</span>
                      <span>({shop.reviewCount})</span>
                    </div>
                    <span className="bg-secondary text-white text-[10px] px-2 py-1 rounded font-bold flex items-center">
                       {shop.distance !== undefined ? `${shop.distance} km` : '...'}
                    </span>
                </div>
              </div>
            </div>
          </div>
        ))}
        {filteredShops.length === 0 && (
           <div className="flex flex-col items-center justify-center py-16 text-gray-400">
             <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mb-4 border-2 border-dashed border-gray-300">
                <SearchIcon className="w-8 h-8 opacity-50" />
             </div>
             <p className="font-bold text-gray-600 uppercase">Không tìm thấy tiệm</p>
             <p className="text-xs mt-1">Không có cửa hàng hoạt động trong khu vực này.</p>
           </div>
        )}
      </main>

      {/* Floating SOS Button */}
      {view === ViewState.HOME && (
         <button 
           onClick={handleSOSClick}
           className="fixed bottom-6 right-6 z-40 bg-red-600 text-white w-14 h-14 rounded-full shadow-2xl flex items-center justify-center hover:bg-red-700 animate-bounce ring-4 ring-red-200"
         >
           <SOSIcon className="w-8 h-8" />
         </button>
      )}
    </div>
  );
};

export default App;
