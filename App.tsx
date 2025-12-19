
import React, { useState, useEffect } from 'react';
import { MemoryRouter, Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { ICONS, MOCK_TOURS, MOCK_PRODUCTS, MOCK_GUIDES, SURVIVAL_GUIDES } from './constants';
import { analyzeHealthAndNutrition, getTrainingRouteSuggestion } from './services/geminiService';
import { storageService } from './services/storageService';
import { gpsService, LocationData } from './services/gpsService';
import { User, HealthStats, Product, CartItem, Order, PaymentMethod, TripPlan, TripMember } from './types';

// --- Placeholder Avatar URL ---
const DEFAULT_AVATAR = "https://api.dicebear.com/7.x/avataaars/svg?seed=Adventure&backgroundColor=b6e3f4";

// --- Thành phần điều hướng an toàn cho môi trường Sandbox/Blob ---
const TrekLink = ({ to, children, className = "" }: any) => {
  const navigate = useNavigate();
  return (
    <div 
      onClick={() => navigate(to)} 
      className={`cursor-pointer ${className}`}
      role="button"
    >
      {children}
    </div>
  );
};

// --- Reusable Mobile UI Components ---
const BottomSheet = ({ isOpen, onClose, title, children }: any) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/40 backdrop-blur-[2px]">
      <div className="w-full max-w-md bg-white rounded-t-[2.5rem] shadow-2xl animate-in slide-in-from-bottom duration-300 ease-out overflow-hidden">
        <div className="flex flex-col items-center pt-3 pb-2 border-b border-gray-50">
          <div className="w-12 h-1.5 bg-gray-200 rounded-full mb-4 cursor-pointer" onClick={onClose} />
          <h3 className="font-outfit font-extrabold text-gray-800 text-lg uppercase tracking-tight">{title}</h3>
        </div>
        <div className="px-6 pb-12 pt-4 max-h-[85vh] overflow-y-auto">{children}</div>
      </div>
      <div className="absolute inset-0 -z-10" onClick={onClose} />
    </div>
  );
};

const Card = ({ children, className = "", onClick }: any) => (
  <div 
    onClick={onClick}
    className={`bg-white rounded-[2rem] p-5 shadow-sm border border-gray-100/50 active:scale-[0.98] transition-all ${className} ${onClick ? 'cursor-pointer' : ''}`}
  >
    {children}
  </div>
);

const Toast = ({ message, type = 'success' }: { message: string, type?: 'success' | 'error' }) => (
  <div className={`fixed top-6 left-4 right-4 z-[200] px-6 py-4 rounded-2xl shadow-2xl text-white font-bold text-sm text-center animate-in fade-in slide-in-from-top-4 duration-300 ${type === 'success' ? 'bg-emerald-600/95' : 'bg-red-600/95'} backdrop-blur-md`}>
    {message}
  </div>
);

// --- Auth Views ---
const LoginView = ({ onLogin, onSwitch }: any) => (
  <div className="space-y-6 animate-in slide-in-from-bottom duration-500">
    <h2 className="text-3xl font-black text-gray-900 text-center tracking-tighter">Chào mừng trở lại</h2>
    <form onSubmit={onLogin} className="space-y-4">
      <input type="text" placeholder="Email hoặc số điện thoại" required className="w-full px-5 py-4 rounded-2xl bg-gray-50 border-none focus:ring-2 focus:ring-emerald-500 outline-none font-medium text-black" />
      <input type="password" placeholder="Mật khẩu" required className="w-full px-5 py-4 rounded-2xl bg-gray-50 border-none focus:ring-2 focus:ring-emerald-500 outline-none font-medium text-black" />
      <button type="submit" className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-black text-lg shadow-xl shadow-emerald-200 active:scale-95 transition-all">Đăng nhập</button>
    </form>
    <div className="flex justify-between px-2 text-sm">
      <button onClick={() => onSwitch('forgot')} className="text-emerald-600 font-bold">Quên mật khẩu?</button>
      <button onClick={() => onSwitch('register')} className="text-gray-400 font-bold">Tạo tài khoản</button>
    </div>
  </div>
);

const RegisterView = ({ onSwitch, onLogin }: any) => (
  <div className="space-y-6 animate-in slide-in-from-right duration-400">
    <h2 className="text-3xl font-black text-gray-900 text-center tracking-tighter">Tham gia Earth Trek</h2>
    <form onSubmit={onLogin} className="space-y-4">
      <input type="text" placeholder="Họ và tên" required className="w-full px-5 py-4 rounded-2xl bg-gray-50 border-none focus:ring-2 focus:ring-emerald-500 outline-none font-medium text-black" />
      <input type="email" placeholder="Địa chỉ Email" required className="w-full px-5 py-4 rounded-2xl bg-gray-50 border-none focus:ring-2 focus:ring-emerald-500 outline-none font-medium text-black" />
      <input type="password" placeholder="Mật khẩu" required className="w-full px-5 py-4 rounded-2xl bg-gray-50 border-none focus:ring-2 focus:ring-emerald-500 outline-none font-medium text-black" />
      <button type="submit" className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-black text-lg shadow-xl shadow-emerald-200">Đăng ký ngay</button>
    </form>
    <button onClick={() => onSwitch('login')} className="w-full text-center text-emerald-600 font-bold text-sm">Đã có tài khoản? Đăng nhập</button>
  </div>
);

const ForgotPasswordView = ({ onSwitch }: any) => {
  const [sent, setSent] = useState(false);
  return (
    <div className="space-y-6 animate-in zoom-in duration-300">
      <h2 className="text-3xl font-black text-gray-900 text-center tracking-tighter">Lấy lại mật khẩu</h2>
      {!sent ? (
        <form onSubmit={(e) => { e.preventDefault(); setSent(true); }} className="space-y-4">
          <p className="text-gray-500 text-center text-sm px-4">Nhập email của bạn để nhận liên kết đặt lại mật khẩu.</p>
          <input type="email" placeholder="Email của bạn" required className="w-full px-5 py-4 rounded-2xl bg-gray-50 border-none focus:ring-2 focus:ring-emerald-500 outline-none font-medium text-black" />
          <button type="submit" className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-black text-lg">Gửi yêu cầu</button>
        </form>
      ) : (
        <div className="text-center space-y-4 py-4">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto"><ICONS.Check className="w-8 h-8" /></div>
          <p className="text-gray-600 font-medium">Chúng tôi đã gửi hướng dẫn tới email của bạn.</p>
        </div>
      )}
      <button onClick={() => onSwitch('login')} className="w-full text-center text-emerald-600 font-bold text-sm">Quay lại đăng nhập</button>
    </div>
  );
};

// --- Main Application Core ---
const AppCore = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [user, setUser] = useState<User | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [tripPlans, setTripPlans] = useState<TripPlan[]>([]);
  const [toast, setToast] = useState<{msg: string, type: 'success' | 'error'} | null>(null);
  const [healthStats, setHealthStats] = useState<HealthStats>({
    steps: 8432, targetSteps: 10000, calories: 1240, distanceKm: 6.2, heartRate: 72, exerciseTimeMinutes: 45
  });

  const navigate = useNavigate();

  // Load dữ liệu từ localStorage khi component mount
  useEffect(() => {
    const savedLoginState = storageService.getLoginState();
    const savedUser = storageService.getUser();
    const savedCart = storageService.getCart();
    const savedOrders = storageService.getOrders();
    const savedTripPlans = storageService.getTripPlans();
    const savedHealthStats = storageService.getHealthStats();

    if (savedLoginState && savedUser) {
      setIsLoggedIn(true);
      setUser(savedUser);
    }
    if (savedCart.length > 0) {
      setCart(savedCart);
    }
    if (savedOrders.length > 0) {
      setOrders(savedOrders);
    }
    if (savedTripPlans.length > 0) {
      setTripPlans(savedTripPlans);
    }
    if (savedHealthStats) {
      setHealthStats(savedHealthStats);
    }
  }, []);

  // Lưu dữ liệu vào localStorage mỗi khi có thay đổi
  useEffect(() => {
    if (isLoggedIn && user) {
      storageService.saveLoginState(true);
      storageService.saveUser(user);
    } else {
      storageService.saveLoginState(false);
    }
  }, [isLoggedIn, user]);

  useEffect(() => {
    storageService.saveCart(cart);
  }, [cart]);

  useEffect(() => {
    storageService.saveOrders(orders);
  }, [orders]);

  useEffect(() => {
    storageService.saveTripPlans(tripPlans);
  }, [tripPlans]);

  useEffect(() => {
    storageService.saveHealthStats(healthStats);
  }, [healthStats]);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const newUser: User = {
      id: 'u1', name: 'Nhà thám hiểm 01', email: 'trekker@earthtrek.vn', phone: '0901234567',
      achievements: [{ id: 'a1', title: 'Sơn Dương', date: '10/01/2024', icon: '⛰️' }],
      emergencyContacts: ['090-1234-888'],
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=u1&backgroundColor=b6e3f4`
    };
    setIsLoggedIn(true);
    setUser(newUser);
    showToast("Chào mừng bạn trở lại!");
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUser(null);
    storageService.clearAll();
    showToast("Đã đăng xuất!");
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-emerald-700 flex flex-col justify-end p-6 font-inter">
        <div className="flex-1 flex flex-col items-center justify-center text-black text-center space-y-4 pb-12">
          <ICONS.Map className="w-24 h-24 text-black animate-bounce" />
          <h1 className="text-6xl font-outfit font-black tracking-tighter">EARTH TREK</h1>
          <p className="font-bold text-lg opacity-90 uppercase tracking-[0.2em]">Adventure Awaits</p>
        </div>
        <div className="bg-white rounded-[3rem] p-10 w-full max-w-md mx-auto shadow-[0_-20px_50px_rgba(0,0,0,0.2)]">
          {authMode === 'login' && <LoginView onLogin={handleLogin} onSwitch={setAuthMode} />}
          {authMode === 'register' && <RegisterView onSwitch={setAuthMode} onLogin={handleLogin} />}
          {authMode === 'forgot' && <ForgotPasswordView onSwitch={setAuthMode} />}
        </div>
        {toast && <Toast message={toast.msg} type={toast.type} />}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFDFD] max-w-md mx-auto shadow-[0_0_100px_rgba(0,0,0,0.1)] relative overflow-x-hidden flex flex-col">
      <header className="fixed top-0 left-0 right-0 z-40 max-w-md mx-auto px-6 py-5 flex justify-between items-center bg-[#FDFDFD]/80 backdrop-blur-xl border-b border-gray-100/50">
        <div className="flex items-center gap-3">
          <div onClick={() => navigate('/profile')} className="w-12 h-12 rounded-[1.2rem] bg-emerald-100 overflow-hidden shadow-sm border-2 border-white transform hover:rotate-6 transition-transform cursor-pointer flex items-center justify-center">
            <img 
              src={user?.avatar || DEFAULT_AVATAR} 
              alt="Avatar" 
              className="w-full h-full object-cover" 
              onError={(e) => { (e.target as HTMLImageElement).src = DEFAULT_AVATAR; }}
            />
          </div>
          <div>
            <p className="text-[9px] font-black text-emerald-600 uppercase tracking-widest leading-none mb-1">Adventure Awaits</p>
            <h2 className="text-sm font-black text-gray-900 leading-none">{user?.name}</h2>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setHealthStats(prev => ({...prev, steps: prev.steps + 500}))} className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl active:scale-90">
            <ICONS.Heart className="w-5 h-5" />
          </button>
          <div onClick={() => navigate('/sos')} className="p-3 bg-red-50 text-red-500 rounded-2xl active:scale-90 transition-all cursor-pointer">
            <ICONS.SOS className="w-5 h-5 animate-pulse" />
          </div>
        </div>
      </header>

      <main className="flex-1 pt-28 pb-32">
        <Routes>
          <Route path="/" element={<Dashboard stats={healthStats} setStats={setHealthStats} showToast={showToast} />} />
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/shop" element={<ShopPage cart={cart} setCart={setCart} showToast={showToast} orders={orders} setOrders={setOrders} />} />
          <Route path="/health" element={<HealthPage stats={healthStats} />} />
          <Route path="/profile" element={<ProfilePage user={user!} orders={orders} tripPlans={tripPlans} onLogout={handleLogout} setUser={setUser} />} />
          <Route path="/survival" element={<SurvivalGuidePage showToast={showToast} />} />
          <Route path="/guides" element={<GuideHiringPage showToast={showToast} />} />
          <Route path="/sos" element={<SOSPage user={user!} showToast={showToast} />} />
          <Route path="/trip-planning" element={<TripPlanningPage showToast={showToast} tripPlans={tripPlans} setTripPlans={setTripPlans} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Navbar cartCount={cart.length} />
      {toast && <Toast message={toast.msg} type={toast.type} />}
    </div>
  );
};

// --- MemoryRouter is safer for blob/iframe environments ---
const App = () => (
  <MemoryRouter>
    <AppCore />
  </MemoryRouter>
);

// --- Tab Bar ---
const Navbar = ({ cartCount }: any) => {
  const location = useLocation();
  const navigate = useNavigate();
  const isActive = (p: string) => location.pathname === p;
  
  return (
    <nav className="fixed bottom-6 left-6 right-6 z-50 max-w-md mx-auto bg-gray-900/98 backdrop-blur-2xl rounded-[2.5rem] p-2 flex justify-around items-center shadow-[0_20px_50px_rgba(0,0,0,0.3)] border border-white/5">
      {[
        { path: '/', icon: <ICONS.Home />, label: 'Home' },
        { path: '/explore', icon: <ICONS.Map />, label: 'Explore' },
        { path: '/shop', icon: <ICONS.Shop />, label: 'Shop', badge: cartCount },
        { path: '/health', icon: <ICONS.Heart />, label: 'Fit' },
        { path: '/profile', icon: <ICONS.User />, label: 'Me' }
      ].map(tab => (
        <div 
          key={tab.path} 
          onClick={() => navigate(tab.path)} 
          className={`relative cursor-pointer flex flex-col items-center justify-center w-14 h-14 rounded-[1.5rem] transition-all duration-300 ${isActive(tab.path) ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/40' : 'text-gray-500 hover:text-gray-400'}`}
        >
          {React.cloneElement(tab.icon as any, { className: 'w-6 h-6' })}
          {tab.badge > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[9px] font-black rounded-full flex items-center justify-center border-2 border-gray-900">
              {tab.badge}
            </span>
          )}
        </div>
      ))}
    </nav>
  );
};

// --- Screens Components ---

const Dashboard = ({ stats, showToast }: any) => {
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [groups] = useState([
    { id: 1, name: 'Săn mây Tà Năng', members: 12, icon: '☁️' },
    { id: 2, name: 'Biệt đội Fansipan', members: 8, icon: '🏔️' }
  ]);

  return (
    <div className="px-6 space-y-8 animate-in fade-in duration-500">
      <div className="space-y-4">
        <div className="flex justify-between items-end">
          <h1 className="text-4xl font-outfit font-black tracking-tighter text-gray-900 leading-tight">Mục tiêu<br/>vận động</h1>
          <button onClick={() => setShowGoalModal(true)} className="p-3 bg-gray-100 rounded-2xl text-gray-400"><ICONS.Settings className="w-5 h-5" /></button>
        </div>
        
        <Card onClick={() => setShowGoalModal(true)} className="relative flex flex-col items-center justify-center p-10 bg-white shadow-xl overflow-hidden">
          <svg className="w-56 h-56 transform -rotate-90 drop-shadow-sm">
            <circle cx="112" cy="112" r="100" stroke="currentColor" strokeWidth="16" fill="transparent" className="text-gray-100" />
            <circle cx="112" cy="112" r="100" stroke="currentColor" strokeWidth="16" fill="transparent" strokeDasharray={628} strokeDashoffset={628 - (628 * Math.min(stats.steps / stats.targetSteps, 1))} className="text-emerald-500 transition-all duration-1000 ease-out stroke-round" />
          </svg>
          <div className="absolute text-center">
            <p className="text-5xl font-outfit font-black text-gray-900">{stats.steps.toLocaleString()}</p>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">/ {stats.targetSteps.toLocaleString()} Bước</p>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Cẩm nang', icon: <ICONS.Map />, link: '/survival', color: 'bg-orange-50 text-orange-600' },
          { label: 'Hướng dẫn', icon: <ICONS.User />, link: '/guides', color: 'bg-blue-50 text-blue-600' },
          { label: 'Cửa hàng', icon: <ICONS.Shop />, link: '/shop', color: 'bg-pink-50 text-pink-600' },
          { label: 'Khám phá', icon: <ICONS.Map />, link: '/explore', color: 'bg-emerald-50 text-emerald-600' }
        ].map((item, i) => (
          <TrekLink key={i} to={item.link} className="flex flex-col items-center gap-2">
            <div className={`w-16 h-16 rounded-[1.8rem] ${item.color} flex items-center justify-center shadow-sm border border-white`}>{React.cloneElement(item.icon, { className: 'w-7 h-7' })}</div>
            <span className="text-[9px] font-black text-gray-500 uppercase tracking-tighter">{item.label}</span>
          </TrekLink>
        ))}
      </div>

      <TrekLink to="/trip-planning" className="block">
        <Card className="bg-gradient-to-r from-emerald-500 to-emerald-600 text-white p-6 relative overflow-hidden">
          <div className="relative z-10">
            <h3 className="text-2xl font-outfit font-black mb-2">Lập kế hoạch chuyến đi</h3>
            <p className="text-sm opacity-90 font-medium">Tạo kế hoạch trekking hoàn chỉnh trong 5 bước đơn giản</p>
            <button className="mt-4 px-6 py-3 bg-white text-emerald-600 rounded-xl font-black text-sm uppercase tracking-widest">
              Bắt đầu ngay →
            </button>
          </div>
          <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-white/10 rounded-full"></div>
        </Card>
      </TrekLink>

      <div className="space-y-4">
        <h3 className="text-xl font-black text-gray-900 px-2">Nhóm của bạn</h3>
        <div className="grid grid-cols-1 gap-3">
          {groups.map(group => (
            <Card key={group.id} className="flex items-center gap-4 py-4 px-6">
              <div className="text-3xl">{group.icon}</div>
              <div className="flex-1">
                <h4 className="font-black text-gray-800">{group.name}</h4>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{group.members} thành viên đang trekking</p>
              </div>
              <button className="p-2 bg-emerald-50 text-emerald-600 rounded-xl"><ICONS.Search className="w-4 h-4" /></button>
            </Card>
          ))}
          <button className="w-full py-4 rounded-[1.5rem] border-2 border-dashed border-gray-100 text-gray-400 font-black text-xs uppercase tracking-widest hover:border-emerald-200 hover:text-emerald-500 transition-all">+ Tạo nhóm mới</button>
        </div>
      </div>

      <BottomSheet isOpen={showGoalModal} onClose={() => setShowGoalModal(false)} title="Thiết lập mục tiêu">
        <div className="space-y-6">
          <div className="space-y-2">
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Số bước chân mục tiêu</p>
            <div className="flex items-center gap-4">
              <button onClick={() => stats.targetSteps > 1000 && showToast("Đã giảm mục tiêu", 'error')} className="w-12 h-12 rounded-xl bg-gray-50 flex items-center justify-center font-black text-xl">-</button>
              <div className="flex-1 text-center text-3xl font-black text-emerald-600">{stats.targetSteps.toLocaleString()}</div>
              <button onClick={() => showToast("Đã tăng mục tiêu")} className="w-12 h-12 rounded-xl bg-gray-50 flex items-center justify-center font-black text-xl">+</button>
            </div>
          </div>
          <button onClick={() => setShowGoalModal(false)} className="w-full bg-emerald-600 text-white py-5 rounded-2xl font-black shadow-xl shadow-emerald-100">Lưu mục tiêu mới</button>
        </div>
      </BottomSheet>
    </div>
  );
};

const ExplorePage = () => {
  const [selected, setSelected] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const filtered = MOCK_TOURS.filter(t => t.name.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="px-6 space-y-6 animate-in fade-in duration-500">
      <div className="space-y-4">
        <h1 className="text-4xl font-outfit font-black tracking-tighter text-gray-900 leading-tight">Khám phá<br/>thế giới</h1>
        <div className="relative">
          <ICONS.Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300" />
          <input 
            type="text" 
            placeholder="Tìm đỉnh núi, khu rừng..." 
            className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white border border-gray-100 shadow-sm focus:ring-2 focus:ring-emerald-500 outline-none font-medium" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-6">
        {filtered.map(tour => (
          <div key={tour.id} onClick={() => setSelected(tour)} className="relative h-72 rounded-[2.5rem] overflow-hidden shadow-xl active:scale-95 transition-all group cursor-pointer">
            <img src={tour.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 flex justify-between items-end text-white">
              <div>
                <span className="px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-[9px] font-black uppercase tracking-widest border border-white/30 mb-2 inline-block">{tour.difficulty}</span>
                <h3 className="text-2xl font-outfit font-black tracking-tight">{tour.name}</h3>
                <p className="text-xs opacity-70 font-medium flex items-center gap-1"><ICONS.Map className="w-3 h-3" /> {tour.location}</p>
              </div>
              <div className="text-right">
                <p className="text-xs font-black text-emerald-400">★ {tour.rating}</p>
                <p className="text-xs font-bold opacity-60">{tour.distance}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <BottomSheet isOpen={!!selected} onClose={() => setSelected(null)} title={selected?.name}>
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gray-50 p-4 rounded-2xl">
              <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Mức độ</p>
              <p className="text-sm font-black text-gray-800">{selected?.difficulty}</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-2xl">
              <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Quãng đường</p>
              <p className="text-sm font-black text-emerald-600">{selected?.distance}</p>
            </div>
          </div>
          <p className="text-gray-500 font-medium leading-relaxed">{selected?.description}</p>
          <button className="w-full bg-emerald-600 text-white py-5 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-emerald-100">Bắt đầu hành trình này</button>
        </div>
      </BottomSheet>
    </div>
  );
};

const ShopPage = ({ cart, setCart, showToast, orders, setOrders }: any) => {
  const [selected, setSelected] = useState<any>(null);
  const [variant, setVariant] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [showPaymentMethods, setShowPaymentMethods] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod | null>(null);

  const addToCart = () => {
    if (!selected || !variant) return;
    
    // Kiểm tra xem sản phẩm đã có trong giỏ chưa (cùng ID và variant)
    const existingIndex = cart.findIndex(
      (item: CartItem) => item.id === selected.id && item.selectedVariant === variant
    );

    if (existingIndex >= 0) {
      // Nếu đã có, tăng số lượng
      const newCart = [...cart];
      newCart[existingIndex].quantity += quantity;
      setCart(newCart);
      showToast(`Đã thêm ${quantity} ${selected.name} vào giỏ!`);
    } else {
      // Nếu chưa có, thêm mới
      setCart([...cart, { ...selected, selectedVariant: variant, quantity }]);
      showToast(`Đã thêm ${quantity} ${selected.name} vào giỏ!`);
    }
    
    setSelected(null);
    setQuantity(1);
  };

  const removeFromCart = (index: number) => {
    const newCart = [...cart];
    newCart.splice(index, 1);
    setCart(newCart);
    showToast("Đã xóa sản phẩm khỏi giỏ!");
  };

  const updateCartQuantity = (index: number, newQuantity: number) => {
    if (newQuantity < 1) {
      removeFromCart(index);
      return;
    }
    const newCart = [...cart];
    newCart[index].quantity = newQuantity;
    setCart(newCart);
  };

  const proceedToCheckout = () => {
    if (cart.length === 0) return;
    setShowPaymentMethods(true);
  };

  const checkout = (paymentMethod: PaymentMethod) => {
    if (cart.length === 0 || !paymentMethod) return;
    
    const newOrder: Order = {
      id: `ET-${Math.floor(Math.random() * 9000) + 1000}`,
      date: new Date().toLocaleDateString('vi-VN'),
      items: [...cart],
      total: cart.reduce((a: any, b: any) => a + (b.price * b.quantity), 0),
      status: 'Chờ xử lý' as const,
      paymentMethod: paymentMethod
    };
    
    setOrders([newOrder, ...orders]);
    setCart([]);
    setIsCartOpen(false);
    setShowPaymentMethods(false);
    setSelectedPaymentMethod(null);
    
    const paymentMethodNames = {
      mobile_banking: 'Mobile Banking',
      e_wallet: 'Ví điện tử',
      cod: 'Thanh toán khi nhận hàng'
    };
    
    showToast(`Thanh toán thành công qua ${paymentMethodNames[paymentMethod]}!`);
  };

  return (
    <div className="px-6 space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <h1 className="text-4xl font-outfit font-black tracking-tighter text-gray-900 leading-tight">Trang bị<br/>trekker</h1>
        <button onClick={() => setIsCartOpen(true)} className="relative p-4 bg-gray-900 text-white rounded-[1.5rem] active:scale-95">
          <ICONS.ShoppingCart className="w-6 h-6" />
          {cart.length > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[20px] h-5 bg-emerald-500 text-[10px] font-black rounded-full flex items-center justify-center border-2 border-[#FDFDFD] px-1">
              {cart.reduce((sum: number, item: CartItem) => sum + item.quantity, 0)}
            </span>
          )}
        </button>
      </div>
      
      <div className="grid grid-cols-2 gap-4 pb-10">
        {MOCK_PRODUCTS.map(p => (
          <Card key={p.id} onClick={() => { setSelected(p); setVariant(p.variants[0]); }} className="p-3 flex flex-col items-start gap-2">
            <div className="w-full aspect-square rounded-[1.5rem] overflow-hidden mb-2">
              <img src={p.image} className="w-full h-full object-cover" alt="" />
            </div>
            <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest leading-none">{p.category}</p>
            <h3 className="font-bold text-gray-800 text-xs line-clamp-1 leading-tight">{p.name}</h3>
            <p className="text-emerald-600 font-black text-sm">{new Intl.NumberFormat('vi-VN').format(p.price)}đ</p>
          </Card>
        ))}
      </div>

      <BottomSheet isOpen={!!selected} onClose={() => setSelected(null)} title="Chi tiết trang bị">
        <div className="space-y-6">
          <img src={selected?.image} className="w-full aspect-square object-cover rounded-[2.5rem]" alt="" />
          <div className="space-y-1">
            <h3 className="text-2xl font-black text-gray-900">{selected?.name}</h3>
            <p className="text-3xl font-outfit font-black text-emerald-600">{new Intl.NumberFormat('vi-VN').format(selected?.price || 0)}đ</p>
          </div>
          <div className="space-y-3">
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Tùy chọn</p>
            <div className="flex flex-wrap gap-2">
              {selected?.variants.map((v: string) => (
                <button key={v} onClick={() => setVariant(v)} className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all ${variant === v ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-100' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>{v}</button>
              ))}
            </div>
          </div>
          <div className="space-y-3">
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Số lượng</p>
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setQuantity(Math.max(1, quantity - 1))} 
                className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center font-black text-xl text-gray-600 active:scale-90"
              >
                -
              </button>
              <div className="flex-1 text-center text-2xl font-black text-emerald-600">{quantity}</div>
              <button 
                onClick={() => setQuantity(quantity + 1)} 
                className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center font-black text-xl text-gray-600 active:scale-90"
              >
                +
              </button>
            </div>
          </div>
          <p className="text-gray-500 text-sm font-medium leading-relaxed">{selected?.description}</p>
          <button 
            onClick={addToCart} 
            disabled={!variant}
            className="w-full bg-emerald-600 text-white py-5 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-emerald-100 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Thêm vào giỏ ({quantity})
          </button>
        </div>
      </BottomSheet>

      <BottomSheet isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} title="Giỏ hàng của bạn">
        <div className="space-y-6">
          {cart.length === 0 ? (
            <div className="text-center py-10 text-gray-400 font-bold italic">Giỏ hàng đang trống...</div>
          ) : (
            <>
              <div className="space-y-4">
                {cart.map((item: any, i: number) => (
                  <div key={i} className="flex items-center gap-4 bg-gray-50 p-4 rounded-2xl">
                    <img src={item.image} className="w-16 h-16 rounded-xl object-cover" alt="" />
                    <div className="flex-1">
                      <h4 className="font-bold text-gray-800 text-sm">{item.name}</h4>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{item.selectedVariant}</p>
                      <p className="font-black text-emerald-600 text-sm">
                        {new Intl.NumberFormat('vi-VN').format(item.price)}đ × {item.quantity}
                      </p>
                      <p className="font-black text-gray-900 text-xs mt-1">
                        = {new Intl.NumberFormat('vi-VN').format(item.price * item.quantity)}đ
                      </p>
                    </div>
                    <div className="flex flex-col items-center gap-2">
                      <div className="flex items-center gap-2 bg-white rounded-xl p-1">
                        <button 
                          onClick={() => updateCartQuantity(i, item.quantity - 1)}
                          className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center font-black text-sm text-gray-600 active:scale-90"
                        >
                          -
                        </button>
                        <span className="w-8 text-center font-black text-sm">{item.quantity}</span>
                        <button 
                          onClick={() => updateCartQuantity(i, item.quantity + 1)}
                          className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center font-black text-sm text-gray-600 active:scale-90"
                        >
                          +
                        </button>
                      </div>
                      <button 
                        onClick={() => removeFromCart(i)} 
                        className="p-2 text-red-400 hover:text-red-600 active:scale-90"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="pt-4 border-t space-y-4">
                <div className="space-y-2 px-2">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-gray-500 text-xs uppercase tracking-widest">Tổng sản phẩm:</span>
                    <span className="font-black text-gray-700">{cart.reduce((sum: number, item: CartItem) => sum + item.quantity, 0)} món</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-black text-gray-400 uppercase text-xs">Tổng tiền:</span>
                    <span className="text-3xl font-outfit font-black text-gray-900">{new Intl.NumberFormat('vi-VN').format(cart.reduce((a: any, b: any) => a + (b.price * b.quantity), 0))}đ</span>
                  </div>
                </div>
                <button onClick={proceedToCheckout} className="w-full bg-emerald-600 text-white py-5 rounded-2xl font-black text-lg shadow-xl shadow-emerald-100 active:scale-95 transition-all">THANH TOÁN NGAY</button>
              </div>
            </>
          )}
        </div>
      </BottomSheet>

      {/* Payment Methods BottomSheet */}
      <BottomSheet isOpen={showPaymentMethods} onClose={() => { setShowPaymentMethods(false); setSelectedPaymentMethod(null); }} title="Chọn phương thức thanh toán">
        <div className="space-y-6">
          {/* Mobile Banking */}
          <div className="space-y-3">
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Mobile Banking</p>
            <div className="grid grid-cols-2 gap-3">
              {[
                { id: 'mobile_banking', name: 'Vietcombank', icon: '🏦', code: 'VCB' },
                { id: 'mobile_banking', name: 'Vietinbank', icon: '🏛️', code: 'CTG' },
                { id: 'mobile_banking', name: 'BIDV', icon: '🏦', code: 'BID' },
                { id: 'mobile_banking', name: 'Techcombank', icon: '💳', code: 'TCB' },
              ].map((bank, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedPaymentMethod('mobile_banking' as PaymentMethod)}
                  className={`p-4 rounded-2xl border-2 transition-all ${
                    selectedPaymentMethod === 'mobile_banking'
                      ? 'border-emerald-500 bg-emerald-50'
                      : 'border-gray-100 bg-white hover:border-gray-200'
                  }`}
                >
                  <div className="text-2xl mb-2">{bank.icon}</div>
                  <p className="text-xs font-black text-gray-800">{bank.name}</p>
                  <p className="text-[9px] text-gray-400 font-bold">{bank.code}</p>
                </button>
              ))}
            </div>
          </div>

          {/* E-Wallet */}
          <div className="space-y-3">
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Ví điện tử</p>
            <div className="grid grid-cols-2 gap-3">
              {[
                { id: 'e_wallet', name: 'MoMo', icon: '💜', color: 'bg-purple-50 border-purple-200' },
                { id: 'e_wallet', name: 'ZaloPay', icon: '💙', color: 'bg-blue-50 border-blue-200' },
                { id: 'e_wallet', name: 'ShopeePay', icon: '🛍️', color: 'bg-orange-50 border-orange-200' },
                { id: 'e_wallet', name: 'VNPay', icon: '💚', color: 'bg-green-50 border-green-200' },
              ].map((wallet, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedPaymentMethod('e_wallet' as PaymentMethod)}
                  className={`p-4 rounded-2xl border-2 transition-all ${
                    selectedPaymentMethod === 'e_wallet'
                      ? 'border-emerald-500 bg-emerald-50'
                      : `${wallet.color} hover:opacity-80`
                  }`}
                >
                  <div className="text-2xl mb-2">{wallet.icon}</div>
                  <p className="text-xs font-black text-gray-800">{wallet.name}</p>
                </button>
              ))}
            </div>
          </div>

          {/* COD */}
          <div className="space-y-3">
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Thanh toán khi nhận hàng</p>
            <button
              onClick={() => setSelectedPaymentMethod('cod' as PaymentMethod)}
              className={`w-full p-5 rounded-2xl border-2 transition-all text-left ${
                selectedPaymentMethod === 'cod'
                  ? 'border-emerald-500 bg-emerald-50'
                  : 'border-gray-100 bg-white hover:border-gray-200'
              }`}
            >
              <div className="flex items-center gap-4">
                <div className="text-3xl">📦</div>
                <div className="flex-1">
                  <p className="text-sm font-black text-gray-800 mb-1">Thanh toán khi nhận hàng (COD)</p>
                  <p className="text-[10px] text-gray-500 font-medium">Thanh toán bằng tiền mặt khi nhận hàng</p>
                </div>
                {selectedPaymentMethod === 'cod' && (
                  <div className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center">
                    <ICONS.Check className="w-4 h-4 text-white" />
                  </div>
                )}
              </div>
            </button>
          </div>

          {/* Checkout Button */}
          <div className="pt-4 border-t space-y-3">
            <div className="bg-gray-50 p-4 rounded-2xl">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-bold text-gray-500">Tổng tiền:</span>
                <span className="text-xl font-outfit font-black text-gray-900">
                  {new Intl.NumberFormat('vi-VN').format(cart.reduce((a: any, b: any) => a + (b.price * b.quantity), 0))}đ
                </span>
              </div>
              {selectedPaymentMethod && (
                <div className="flex items-center gap-2 pt-2 border-t border-gray-200">
                  <ICONS.Check className="w-4 h-4 text-emerald-500" />
                  <span className="text-[10px] font-bold text-emerald-600">
                    {selectedPaymentMethod === 'mobile_banking' && 'Mobile Banking'}
                    {selectedPaymentMethod === 'e_wallet' && 'Ví điện tử'}
                    {selectedPaymentMethod === 'cod' && 'Thanh toán khi nhận hàng'}
                  </span>
                </div>
              )}
            </div>
            <button
              onClick={() => selectedPaymentMethod && checkout(selectedPaymentMethod)}
              disabled={!selectedPaymentMethod}
              className="w-full bg-emerald-600 text-white py-5 rounded-2xl font-black text-lg shadow-xl shadow-emerald-100 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {selectedPaymentMethod ? 'XÁC NHẬN THANH TOÁN' : 'VUI LÒNG CHỌN PHƯƠNG THỨC'}
            </button>
          </div>
        </div>
      </BottomSheet>
    </div>
  );
};

const HealthPage = ({ stats }: any) => {
  const [analysis, setAnalysis] = useState<any>(null);
  const [trainingPlan, setTrainingPlan] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const analyze = async () => {
    setLoading(true);
    const [healthRes, trainRes] = await Promise.all([
      analyzeHealthAndNutrition(stats),
      getTrainingRouteSuggestion(stats)
    ]);
    setAnalysis(healthRes);
    setTrainingPlan(trainRes);
    setLoading(false);
  };

  return (
    <div className="px-6 space-y-8 animate-in fade-in duration-500">
      <h1 className="text-4xl font-outfit font-black tracking-tighter text-gray-900 leading-tight">Thể trạng<br/>& Phân tích</h1>
      
      <div className="grid grid-cols-2 gap-4">
        <Card className="flex flex-col items-center text-center gap-2 py-6">
          <div className="p-3 bg-red-50 text-red-500 rounded-2xl"><ICONS.Heart className="w-6 h-6" /></div>
          <p className="text-3xl font-outfit font-black text-gray-800 leading-none">{stats.heartRate}</p>
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Nhịp tim (BPM)</p>
        </Card>
        <Card className="flex flex-col items-center text-center gap-2 py-6">
          <div className="p-3 bg-blue-50 text-blue-500 rounded-2xl"><ICONS.Check className="w-6 h-6" /></div>
          <p className="text-3xl font-outfit font-black text-gray-800 leading-none">{stats.exerciseTimeMinutes}</p>
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Vận động (Phút)</p>
        </Card>
      </div>

      <div className="bg-emerald-600 rounded-[3rem] p-8 text-white space-y-6 shadow-2xl shadow-emerald-100">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-black">AI Huấn luyện viên</h2>
            <p className="text-xs opacity-70 font-medium tracking-wide">Phân tích dữ liệu bằng Gemini AI</p>
          </div>
          <button onClick={analyze} disabled={loading} className="p-4 bg-white/20 rounded-[1.5rem] hover:bg-white/30 transition-all active:scale-90">
            {loading ? <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <ICONS.Settings className="w-6 h-6" />}
          </button>
        </div>

        {analysis ? (
          <div className="space-y-6 animate-in slide-in-from-top duration-500">
            <div className="p-6 bg-white/10 rounded-[2rem] border border-white/10">
              <p className="text-[10px] font-black uppercase opacity-60 tracking-widest mb-2">Đánh giá chung</p>
              <p className="text-sm font-medium leading-relaxed italic">"{analysis.analysis}"</p>
              <div className="mt-4 flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-widest">Cường độ:</span>
                <span className="bg-white/20 px-3 py-1 rounded-full text-[10px] font-black">{analysis.intensity}</span>
              </div>
            </div>
            
            {trainingPlan && (
              <div className="space-y-3">
                <p className="text-[10px] font-black uppercase opacity-60 tracking-widest">Lộ trình 7 ngày</p>
                <div className="space-y-2">
                  {trainingPlan.schedule.slice(0, 3).map((s: any, i: number) => (
                    <div key={i} className="flex justify-between items-center bg-white/10 p-4 rounded-2xl">
                      <span className="text-xs font-black">{s.day}</span>
                      <span className="text-[10px] font-bold opacity-80">{s.activity}</span>
                      <span className={`text-[8px] px-2 py-0.5 rounded-full font-black uppercase ${s.intensity.toLowerCase().includes('cao') ? 'bg-red-500' : 'bg-emerald-500'}`}>{s.intensity}</span>
                    </div>
                  ))}
                  <button className="w-full text-center text-[10px] font-black uppercase tracking-widest opacity-60 pt-2">Xem chi tiết lộ trình</button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="py-8 text-center space-y-4">
            <p className="text-emerald-100 text-sm font-medium leading-relaxed">Nhấn nút cài đặt phía trên để bắt đầu phân tích sức khỏe và nhận lộ trình tập luyện cá nhân hóa.</p>
          </div>
        )}
      </div>
    </div>
  );
};

const SOSPage = ({ user, showToast }: any) => {
  const [countdown, setCountdown] = useState<number | null>(null);
  const [contacts, setContacts] = useState(user.emergencyContacts);
  const [isAlertActive, setIsAlertActive] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<LocationData | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [isGettingLocation, setIsGettingLocation] = useState(false);

  // Lấy vị trí GPS khi component mount
  useEffect(() => {
    if (gpsService.isSupported()) {
      setIsGettingLocation(true);
      gpsService.getCurrentPosition()
        .then((location) => {
          setCurrentLocation(location);
          setLocationError(null);
          setIsGettingLocation(false);
        })
        .catch((error) => {
          setLocationError('Không thể lấy vị trí GPS. Vui lòng kiểm tra quyền truy cập vị trí.');
          setIsGettingLocation(false);
          console.error('GPS Error:', error);
        });
    } else {
      setLocationError('Trình duyệt không hỗ trợ Geolocation API');
    }
  }, []);

  const triggerSOS = async () => {
    // Lấy vị trí GPS mới nhất trước khi kích hoạt SOS
    setIsGettingLocation(true);
    try {
      const location = await gpsService.getCurrentPosition({ enableHighAccuracy: true });
      if (location) {
        setCurrentLocation(location);
        // Lưu vị trí vào storage
        storageService.saveLocation({
          lat: location.lat,
          lng: location.lng,
          timestamp: Date.now(),
          accuracy: location.accuracy,
        });
        setCountdown(10);
      } else {
        showToast("Không thể lấy vị trí GPS!", 'error');
      }
    } catch (error) {
      showToast("Lỗi lấy vị trí GPS. Vẫn tiếp tục kích hoạt SOS...", 'error');
      setCountdown(10);
    } finally {
      setIsGettingLocation(false);
    }
  };

  useEffect(() => {
    if (countdown === 0) {
      setIsAlertActive(true);
      setCountdown(null);
      
      // Gửi thông tin vị trí (trong thực tế sẽ gửi tới server)
      if (currentLocation) {
        const locationMessage = `Vị trí khẩn cấp: ${currentLocation.lat.toFixed(6)}, ${currentLocation.lng.toFixed(6)}\nĐộ chính xác: ${Math.round(currentLocation.accuracy)}m\nGoogle Maps: https://maps.google.com/?q=${currentLocation.lat},${currentLocation.lng}`;
        console.log('SOS Location:', locationMessage);
        
        // Trong thực tế: gửi SMS hoặc API call tới emergency services
        // Ví dụ: sendSMSToEmergency(locationMessage, contacts);
      }
      
      showToast("ĐÃ GỬI TÍN HIỆU CỨU HỘ!", 'error');
    }
    if (countdown === null) return;
    const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown, currentLocation]);

  return (
    <div className="px-6 space-y-8 animate-in fade-in duration-500">
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-outfit font-black tracking-tighter text-red-600 leading-tight">Trung tâm<br/>Khẩn cấp</h1>
        <p className="text-gray-400 text-sm font-medium">Hỗ trợ bạn trong mọi tình huống nguy cấp</p>
      </div>

      {/* Hiển thị thông tin GPS */}
      {currentLocation && (
        <Card className="bg-emerald-50 border-emerald-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500 rounded-xl">
              <ICONS.Map className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <p className="text-[9px] font-black text-emerald-600 uppercase tracking-widest mb-1">Vị trí GPS</p>
              <p className="text-xs font-bold text-gray-700">
                {currentLocation.lat.toFixed(6)}, {currentLocation.lng.toFixed(6)}
              </p>
              <p className="text-[9px] text-gray-500 font-medium">Độ chính xác: ±{Math.round(currentLocation.accuracy)}m</p>
            </div>
          </div>
        </Card>
      )}

      {locationError && (
        <Card className="bg-orange-50 border-orange-200">
          <p className="text-xs font-bold text-orange-700 text-center">{locationError}</p>
        </Card>
      )}

      <div className="flex justify-center py-10">
        <button 
          onClick={triggerSOS}
          disabled={countdown !== null || isAlertActive || isGettingLocation}
          className={`w-64 h-64 rounded-full flex flex-col items-center justify-center shadow-2xl transform active:scale-95 transition-all relative ${isAlertActive ? 'bg-red-600 shadow-red-500/50' : countdown !== null ? 'bg-orange-500' : 'bg-red-500'} ${isGettingLocation ? 'opacity-50' : ''}`}
        >
          <div className="absolute inset-0 rounded-full border-8 border-white/20 animate-ping" />
          {isGettingLocation ? (
            <div className="w-12 h-12 border-4 border-white/30 border-t-white rounded-full animate-spin mb-2" />
          ) : (
            <ICONS.SOS className="w-20 h-20 text-white mb-2" />
          )}
          <span className="text-white font-black text-2xl uppercase tracking-widest">
            {isGettingLocation ? 'ĐANG LẤY VỊ TRÍ...' : countdown !== null ? countdown : isAlertActive ? 'SOS ACTIVE' : 'SOS'}
          </span>
          {!isAlertActive && countdown === null && !isGettingLocation && <p className="text-white/60 text-[10px] font-bold mt-2">Nhấn để kích hoạt</p>}
        </button>
      </div>

      {countdown !== null && (
        <button onClick={() => setCountdown(null)} className="w-full bg-gray-900 text-white py-4 rounded-2xl font-black text-sm uppercase tracking-widest">HỦY KÍCH HOẠT (TRONG {countdown}S)</button>
      )}

      {isAlertActive && (
        <div className="bg-red-50 border border-red-100 p-6 rounded-[2.5rem] space-y-4">
          <p className="text-red-700 text-sm font-bold text-center leading-relaxed">Vị trí GPS của bạn đã được gửi tới cứu hộ 115 và {contacts.length} người thân.</p>
          {currentLocation && (
            <div className="bg-white p-4 rounded-2xl">
              <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-2">Tọa độ đã gửi:</p>
              <p className="text-xs font-bold text-gray-700 mb-1">
                {currentLocation.lat.toFixed(6)}, {currentLocation.lng.toFixed(6)}
              </p>
              <a 
                href={`https://maps.google.com/?q=${currentLocation.lat},${currentLocation.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-600 text-[10px] font-black uppercase tracking-widest"
              >
                Xem trên Google Maps →
              </a>
            </div>
          )}
          <a href="tel:115" className="w-full bg-red-600 text-white py-5 rounded-2xl font-black text-lg text-center shadow-xl shadow-red-200 block">GỌI NGAY 115</a>
          <button onClick={() => setIsAlertActive(false)} className="w-full text-gray-400 font-bold text-sm">Kết thúc báo động</button>
        </div>
      )}

      <div className="space-y-4">
        <div className="flex justify-between items-center px-2">
          <h3 className="text-lg font-black text-gray-800">Người thân nhận tin</h3>
          <button className="text-emerald-600 font-black text-xs uppercase tracking-widest">+ Thêm</button>
        </div>
        <div className="space-y-2">
          {contacts.map((c: string, i: number) => (
            <div key={i} className="bg-white p-5 rounded-[1.8rem] border border-gray-100 flex justify-between items-center shadow-sm">
              <span className="font-bold text-gray-700">{c}</span>
              <ICONS.Phone className="w-5 h-5 text-emerald-500" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const ProfilePage = ({ user, orders, tripPlans = [], onLogout, setUser }: any) => {
  const [showEdit, setShowEdit] = useState(false);
  const [tempName, setTempName] = useState(user?.name || '');
  const navigate = useNavigate();
  
  if (!user) {
    return <div className="px-6 py-10 text-center text-gray-400">Đang tải...</div>;
  }

  const saveProfile = () => {
    setUser({...user, name: tempName});
    setShowEdit(false);
  };

  return (
    <div className="px-6 space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col items-center gap-6 text-center pt-4">
        <div className="w-40 h-40 rounded-[3.5rem] bg-white p-3 shadow-2xl border border-gray-100 relative group overflow-hidden flex items-center justify-center">
          <img 
            src={user.avatar || DEFAULT_AVATAR} 
            className="w-full h-full object-cover rounded-[3rem]" 
            alt="User Avatar" 
            onError={(e) => { (e.target as HTMLImageElement).src = DEFAULT_AVATAR; }}
          />
          <button onClick={() => setShowEdit(true)} className="absolute -bottom-2 -right-2 bg-emerald-500 text-white p-3 rounded-[1.5rem] shadow-xl hover:scale-110 transition-transform">
            <ICONS.Settings className="w-5 h-5" />
          </button>
        </div>
        <div>
          <h2 className="text-4xl font-outfit font-black text-gray-900 leading-tight">{user.name}</h2>
          <p className="text-gray-400 font-bold text-sm tracking-tight">{user.email}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Card className="text-center py-6">
          <p className="text-3xl font-outfit font-black text-emerald-600 leading-none">{orders.length}</p>
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-2">Đơn hàng</p>
        </Card>
        <Card className="text-center py-6">
          <p className="text-3xl font-outfit font-black text-emerald-600 leading-none">{user.achievements.length}</p>
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-2">Thành tựu</p>
        </Card>
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-center px-2">
          <h3 className="text-lg font-black text-gray-800 uppercase tracking-tighter">Kế hoạch chuyến đi</h3>
          <TrekLink to="/trip-planning" className="text-emerald-600 font-black text-xs uppercase tracking-widest">+ Tạo mới</TrekLink>
        </div>
        <div className="space-y-3">
          {(!tripPlans || tripPlans.length === 0) ? (
            <Card className="text-center py-10 opacity-50 italic text-gray-400 font-bold">
              Chưa có kế hoạch nào
              <TrekLink to="/trip-planning" className="block mt-4 text-emerald-600 font-black text-sm">Tạo kế hoạch đầu tiên →</TrekLink>
            </Card>
          ) : (
            tripPlans.map((plan: TripPlan) => {
              const statusColors = {
                'Chờ xác nhận từ earth trek': 'bg-orange-50 text-orange-600',
                'Đã xác nhận': 'bg-blue-50 text-blue-600',
                'Đang diễn ra': 'bg-emerald-50 text-emerald-600',
                'Đã hoàn thành': 'bg-gray-50 text-gray-600',
                'Đã hủy': 'bg-red-50 text-red-600'
              };
              return (
                <Card key={plan.id} className="p-5 space-y-3">
                  <div className="flex gap-4">
                    <img src={plan.tourImage} className="w-20 h-20 rounded-2xl object-cover" alt="" />
                    <div className="flex-1">
                      <h4 className="font-black text-gray-900 mb-1">{plan.tourName}</h4>
                      <p className="text-xs text-gray-500 mb-2">{plan.tourLocation}</p>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-[9px] font-bold text-gray-400">📅 {new Date(plan.startDate).toLocaleDateString('vi-VN')}</span>
                        <span className="text-[9px] font-bold text-gray-400">⏱️ {plan.duration} ngày</span>
                        <span className="text-[9px] font-bold text-gray-400">👥 {plan.members.length} người</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className={`text-[8px] px-2 py-1 rounded-full font-black uppercase ${statusColors[plan.status] || 'bg-gray-100 text-gray-600'}`}>
                          {plan.status}
                        </span>
                        {plan.guideName && (
                          <span className="text-[8px] text-gray-500">HDV: {plan.guideName}</span>
                        )}
                      </div>
                    </div>
                  </div>
                  {plan.totalCost > 0 && (
                    <div className="pt-2 border-t border-gray-100 flex justify-between items-center">
                      <span className="text-[9px] font-bold text-gray-500 uppercase">Tổng chi phí:</span>
                      <span className="font-black text-emerald-600">{new Intl.NumberFormat('vi-VN').format(plan.totalCost)}đ</span>
                    </div>
                  )}
                </Card>
              );
            })
          )}
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-black text-gray-800 px-2 uppercase tracking-tighter">Lịch sử giao dịch</h3>
        <div className="space-y-3">
          {orders.length === 0 ? (
            <Card className="text-center py-10 opacity-50 italic text-gray-400 font-bold">Chưa có đơn hàng nào</Card>
          ) : (
            orders.map((o: Order) => {
              const paymentMethodNames = {
                mobile_banking: '🏦 Mobile Banking',
                e_wallet: '💳 Ví điện tử',
                cod: '📦 COD'
              };
              return (
                <Card key={o.id} className="p-5 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-xs font-black text-gray-900 mb-1">{o.id}</p>
                      <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">{o.date}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-black text-emerald-600 text-lg">{new Intl.NumberFormat('vi-VN').format(o.total)}đ</p>
                      <span className="text-[8px] px-2 py-0.5 bg-blue-50 text-blue-600 rounded-full font-black uppercase">{o.status}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
                    <span className="text-[9px] font-bold text-gray-500 uppercase tracking-widest">Thanh toán:</span>
                    <span className="text-[9px] font-black text-gray-700">{paymentMethodNames[o.paymentMethod] || 'N/A'}</span>
                  </div>
                </Card>
              );
            })
          )}
        </div>
      </div>

      <div className="space-y-3 pb-6">
        {[
          { icon: <ICONS.Phone />, label: 'Quản lý số khẩn cấp', path: '/sos' },
          { icon: <ICONS.Map />, label: 'Bản đồ ngoại tuyến', path: '/survival' },
          { icon: <ICONS.Settings />, label: 'Cài đặt riêng tư', path: '#' }
        ].map((item, i) => (
          <div key={i} onClick={() => item.path !== '#' && navigate(item.path)} className="w-full bg-white px-6 py-6 rounded-[2.2rem] flex justify-between items-center shadow-sm border border-gray-100 active:scale-98 transition-all cursor-pointer">
            <div className="flex items-center gap-4">
              <div className="text-gray-400 p-2 bg-gray-50 rounded-xl">{React.cloneElement(item.icon as any, {className: 'w-5 h-5'})}</div>
              <span className="text-sm font-bold text-gray-700">{item.label}</span>
            </div>
            <span className="text-gray-200">›</span>
          </div>
        ))}
        <button onClick={onLogout} className="w-full bg-red-50 text-red-600 py-6 rounded-[2.2rem] font-black text-sm uppercase tracking-[0.2em] mt-6 shadow-sm shadow-red-100">Đăng xuất</button>
      </div>

      <BottomSheet isOpen={showEdit} onClose={() => setShowEdit(false)} title="Chỉnh sửa hồ sơ">
        <div className="space-y-6">
          <div className="space-y-2">
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Tên hiển thị</p>
            <input 
              type="text" 
              value={tempName} 
              onChange={(e) => setTempName(e.target.value)}
              className="w-full px-5 py-4 rounded-2xl bg-gray-50 border-none focus:ring-2 focus:ring-emerald-500 outline-none font-black text-xl text-gray-900" 
            />
          </div>
          <button onClick={saveProfile} className="w-full bg-emerald-600 text-white py-5 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-emerald-100">Lưu thay đổi</button>
          <button className="w-full text-red-500 font-bold text-xs uppercase tracking-widest pt-4">Xóa tài khoản vĩnh viễn</button>
        </div>
      </BottomSheet>
    </div>
  );
};

const GuideHiringPage = ({ showToast }: any) => {
  const [selected, setSelected] = useState<any>(null);
  return (
    <div className="px-6 space-y-6 animate-in fade-in duration-500">
      <h1 className="text-4xl font-outfit font-black tracking-tighter text-gray-900 leading-tight">Hướng dẫn viên<br/>bản địa</h1>
      <div className="space-y-4">
        {MOCK_GUIDES.map(guide => (
          <Card key={guide.id} className="flex gap-4 p-4 items-center" onClick={() => setSelected(guide)}>
            <img src={guide.image} className="w-24 h-24 rounded-[1.8rem] object-cover shadow-md" alt="" />
            <div className="flex-1 space-y-1">
              <div className="flex justify-between items-start">
                <h3 className="font-black text-gray-800 leading-none">{guide.name}</h3>
                <span className="text-[9px] font-black text-emerald-600">{new Intl.NumberFormat('vi-VN').format(guide.pricePerDay)}đ</span>
              </div>
              <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">{guide.specialty}</p>
              <div className="flex items-center gap-2 pt-2">
                <span className="text-[8px] bg-gray-100 px-2 py-0.5 rounded-full text-gray-500 font-black">★ {guide.rating}</span>
                <span className="text-[8px] bg-gray-100 px-2 py-0.5 rounded-full text-gray-500 font-black">{guide.experienceYears}Y EXP</span>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <BottomSheet isOpen={!!selected} onClose={() => setSelected(null)} title="Hồ sơ hướng dẫn viên">
        <div className="space-y-6 text-center">
          <div className="w-40 h-40 rounded-[3rem] overflow-hidden mx-auto shadow-2xl border-4 border-white">
            <img src={selected?.image} className="w-full h-full object-cover" alt="" />
          </div>
          <div className="space-y-1">
            <h3 className="text-3xl font-black text-gray-900">{selected?.name}</h3>
            <p className="text-sm font-black text-emerald-600 uppercase tracking-[0.2em]">{selected?.specialty}</p>
          </div>
          <p className="text-gray-500 font-medium text-sm leading-relaxed px-4">{selected?.bio}</p>
          <div className="bg-gray-50 p-6 rounded-[2.5rem] space-y-3">
             <div className="flex justify-between font-black text-xs uppercase tracking-widest text-gray-400">
               <span>Chi phí:</span>
               <span className="text-emerald-600">{new Intl.NumberFormat('vi-VN').format(selected?.pricePerDay || 0)}đ / ngày</span>
             </div>
             <p className="text-[10px] text-gray-400 text-left leading-relaxed">*Chi phí chưa bao gồm ăn uống và di chuyển của hướng dẫn viên.</p>
          </div>
          <button onClick={() => { setSelected(null); showToast("Đã gửi yêu cầu thuê HDV!"); }} className="w-full bg-emerald-600 text-white py-5 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-emerald-100">XÁC NHẬN THUÊ NGAY</button>
        </div>
      </BottomSheet>
    </div>
  );
};

const SurvivalGuidePage = ({ showToast }: any) => {
  const [downloading, setDownloading] = useState(false);
  const [progress, setProgress] = useState(0);

  const startDownload = () => {
    setDownloading(true);
    setProgress(0);
    const interval = setInterval(() => {
      setProgress(p => {
        if (p >= 100) {
          clearInterval(interval);
          setDownloading(false);
          showToast("Đã tải xong bản đồ Sa Pa!");
          return 100;
        }
        return p + 10;
      });
    }, 200);
  };

  return (
    <div className="px-6 space-y-8 animate-in fade-in duration-500">
      <h1 className="text-4xl font-outfit font-black tracking-tighter text-gray-900 leading-tight">Cẩm nang<br/>sinh tồn</h1>
      
      <div className="bg-gray-900 rounded-[3rem] p-10 text-white space-y-6 relative overflow-hidden shadow-2xl">
        <div className="relative z-10 space-y-4">
          <div className="inline-flex px-3 py-1 bg-emerald-500 rounded-full text-[9px] font-black uppercase tracking-widest">Dành cho bạn</div>
          <h4 className="text-3xl font-outfit font-black leading-tight">Bản đồ ngoại tuyến</h4>
          <p className="text-xs opacity-60 leading-relaxed font-medium">Đảm bảo an toàn khi trekking vào vùng lõi rừng quốc gia không có sóng điện thoại.</p>
          
          {downloading ? (
            <div className="space-y-2">
              <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
              </div>
              <p className="text-[8px] font-black uppercase tracking-widest text-emerald-500 animate-pulse">Đang tải: {progress}%</p>
            </div>
          ) : (
            <button onClick={startDownload} className="bg-white text-gray-900 px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl active:scale-95 transition-all">Tải vùng: Sa Pa (42MB)</button>
          )}
        </div>
        <ICONS.Map className="absolute -bottom-10 -right-10 w-64 h-64 text-white/5 rotate-12" />
      </div>

      <div className="space-y-6">
        <h3 className="text-xl font-black text-gray-900 px-2 uppercase tracking-tighter">Tài liệu sinh tồn</h3>
        {SURVIVAL_GUIDES.map(doc => (
          <Card key={doc.id} className="space-y-4 relative overflow-hidden p-8">
            <span className="inline-flex px-4 py-1.5 bg-orange-100 text-orange-700 rounded-full text-[9px] font-black uppercase tracking-widest">{doc.category}</span>
            <h3 className="text-2xl font-outfit font-black text-gray-800 leading-tight">{doc.title}</h3>
            <p className="text-sm text-gray-500 font-medium leading-relaxed">{doc.content}</p>
            <div className="pt-2 border-t border-gray-50 flex justify-between items-center">
               <button onClick={() => showToast(`Đã lưu ${doc.title}`)} className="text-emerald-600 font-black text-[10px] uppercase tracking-widest flex items-center gap-1">Lưu ngoại tuyến <ICONS.Check className="w-3 h-3" /></button>
               <ICONS.Search className="w-5 h-5 text-gray-200" />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

const TripPlanningPage = ({ showToast, tripPlans, setTripPlans }: any) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedTour, setSelectedTour] = useState<any>(null);
  const [startDate, setStartDate] = useState('');
  const [duration, setDuration] = useState(1);
  const [members, setMembers] = useState<TripMember[]>([]);
  const [selectedGuide, setSelectedGuide] = useState<any>(null);
  const [showMemberForm, setShowMemberForm] = useState(false);
  const [editingMemberIndex, setEditingMemberIndex] = useState<number | null>(null);
  const [memberForm, setMemberForm] = useState<TripMember>({
    id: '',
    name: '',
    age: 18,
    phone: '',
    email: '',
    emergencyContact: '',
    healthConditions: '',
    experienceLevel: 'Mới bắt đầu'
  });

  const steps = [
    { number: 1, title: 'Chọn địa điểm' },
    { number: 2, title: 'Thời gian' },
    { number: 3, title: 'Thành viên' },
    { number: 4, title: 'Hướng dẫn viên' },
    { number: 5, title: 'Xem lại' }
  ];

  const resetForm = () => {
    setCurrentStep(1);
    setSelectedTour(null);
    setStartDate('');
    setDuration(1);
    setMembers([]);
    setSelectedGuide(null);
  };

  const addOrUpdateMember = () => {
    if (!memberForm.name || !memberForm.phone) {
      showToast('Vui lòng điền đầy đủ thông tin!', 'error');
      return;
    }

    const wasEmpty = members.length === 0;
    const isNewMember = editingMemberIndex === null;

    if (editingMemberIndex !== null) {
      const newMembers = [...members];
      newMembers[editingMemberIndex] = { ...memberForm, id: members[editingMemberIndex].id };
      setMembers(newMembers);
    } else {
      setMembers([...members, { ...memberForm, id: `member-${Date.now()}` }]);
    }

    setMemberForm({
      id: '',
      name: '',
      age: 18,
      phone: '',
      email: '',
      emergencyContact: '',
      healthConditions: '',
      experienceLevel: 'Mới bắt đầu'
    });
    setShowMemberForm(false);
    setEditingMemberIndex(null);
    
    // Tự động chuyển sang bước tiếp theo sau khi thêm thành viên đầu tiên
    if (wasEmpty && isNewMember) {
      setTimeout(() => {
        setCurrentStep(4);
      }, 500);
    }
  };

  const editMember = (index: number) => {
    setMemberForm(members[index]);
    setEditingMemberIndex(index);
    setShowMemberForm(true);
  };

  const removeMember = (index: number) => {
    setMembers(members.filter((_, i) => i !== index));
  };

  const calculateTotalCost = () => {
    let cost = 0;
    if (selectedGuide && duration) {
      cost += selectedGuide.pricePerDay * duration;
    }
    // Có thể thêm các chi phí khác ở đây
    return cost;
  };

  const submitTripPlan = () => {
    if (!selectedTour || !startDate || members.length === 0) {
      showToast('Vui lòng hoàn thành tất cả các bước!', 'error');
      return;
    }

    const tripPlan: TripPlan = {
      id: `TRIP-${Math.floor(Math.random() * 9000) + 1000}`,
      tourId: selectedTour.id,
      tourName: selectedTour.name,
      tourLocation: selectedTour.location,
      tourImage: selectedTour.image,
      startDate,
      duration,
      members,
      guideId: selectedGuide?.id,
      guideName: selectedGuide?.name,
      guidePrice: selectedGuide?.pricePerDay,
      totalCost: calculateTotalCost(),
      status: 'Chờ xác nhận từ earth trek',
      createdAt: new Date().toISOString(),
    };

    setTripPlans([tripPlan, ...tripPlans]);
    storageService.addTripPlan(tripPlan);
    resetForm();
    showToast('Đã gửi kế hoạch chuyến đi! Chờ xác nhận từ Earth Trek.');
  };

  const nextStep = () => {
    // Validation cho từng bước
    if (currentStep === 1) {
      if (!selectedTour) {
        showToast('Vui lòng chọn địa điểm!', 'error');
        return;
      }
    } else if (currentStep === 2) {
      if (!startDate || duration < 1) {
        showToast('Vui lòng nhập thời gian hợp lệ!', 'error');
        return;
      }
    } else if (currentStep === 3) {
      if (members.length === 0) {
        showToast('Vui lòng thêm ít nhất một thành viên!', 'error');
        return;
      }
    }
    // Bước 4 không bắt buộc chọn guide, có thể bỏ qua
    // Bước 5 là review, không cần validation
    
    // Chuyển sang bước tiếp theo nếu validation pass
    if (currentStep < 5) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const prevStep = () => {
    setCurrentStep(Math.max(currentStep - 1, 1));
  };

  return (
    <div className="px-6 space-y-6 animate-in fade-in duration-500 pb-32">
      <div className="flex items-center justify-between">
        <h1 className="text-4xl font-outfit font-black tracking-tighter text-gray-900 leading-tight">Lập kế hoạch<br/>chuyến đi</h1>
        {currentStep > 1 && (
          <button onClick={prevStep} className="p-3 bg-gray-100 rounded-2xl text-gray-600">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
        )}
      </div>

      {/* Progress Steps */}
      <div className="flex items-center justify-between mb-8">
        {steps.map((step, idx) => (
          <div key={step.number} className="flex items-center flex-1">
            <div className="flex flex-col items-center flex-1">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-sm transition-all ${
                currentStep >= step.number ? 'bg-emerald-500 text-white' : 'bg-gray-100 text-gray-400'
              }`}>
                {currentStep > step.number ? <ICONS.Check className="w-6 h-6" /> : step.number}
              </div>
              <p className={`text-[8px] font-black mt-2 text-center ${currentStep >= step.number ? 'text-emerald-600' : 'text-gray-400'}`}>
                {step.title}
              </p>
            </div>
            {idx < steps.length - 1 && (
              <div className={`h-1 flex-1 mx-2 ${currentStep > step.number ? 'bg-emerald-500' : 'bg-gray-100'}`} />
            )}
          </div>
        ))}
      </div>

      {/* Step 1: Chọn địa điểm */}
      {currentStep === 1 && (
        <div className="space-y-4">
          <h2 className="text-2xl font-black text-gray-900">Chọn địa điểm trekking</h2>
          <div className="space-y-4">
            {MOCK_TOURS.map(tour => (
              <Card
                key={tour.id}
                onClick={() => {
                  setSelectedTour(tour);
                  // Tự động chuyển sang bước tiếp theo sau 500ms
                  setTimeout(() => {
                    setCurrentStep(2);
                  }, 500);
                }}
                className={`p-4 ${selectedTour?.id === tour.id ? 'ring-2 ring-emerald-500' : ''}`}
              >
                <div className="flex gap-4">
                  <img src={tour.image} className="w-24 h-24 rounded-2xl object-cover" alt="" />
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-black text-gray-900 text-lg">{tour.name}</h3>
                      {selectedTour?.id === tour.id && (
                        <div className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center">
                          <ICONS.Check className="w-4 h-4 text-white" />
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mb-2">{tour.location}</p>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-1 bg-gray-100 rounded-full text-[9px] font-black text-gray-600">{tour.difficulty}</span>
                      <span className="text-[9px] font-black text-emerald-600">★ {tour.rating}</span>
                      <span className="text-[9px] font-bold text-gray-400">{tour.distance}</span>
                    </div>
                    <p className="text-xs text-gray-600 mt-2">{tour.description}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Step 2: Thời gian */}
      {currentStep === 2 && (
        <div className="space-y-6">
          <h2 className="text-2xl font-black text-gray-900">Thời gian khởi hành</h2>
          <div className="space-y-4">
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Ngày khởi hành</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  // Tự động chuyển sang bước tiếp theo nếu đã có đủ thông tin
                  if (e.target.value && duration >= 1) {
                    setTimeout(() => {
                      setCurrentStep(3);
                    }, 500);
                  }
                }}
                min={new Date().toISOString().split('T')[0]}
                className="w-full px-5 py-4 rounded-2xl bg-gray-50 border-none focus:ring-2 focus:ring-emerald-500 outline-none font-medium"
              />
            </div>
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Số ngày</label>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => {
                    const newDuration = Math.max(1, duration - 1);
                    setDuration(newDuration);
                    // Tự động chuyển nếu đã có đủ thông tin
                    if (startDate && newDuration >= 1) {
                      setTimeout(() => {
                        setCurrentStep(3);
                      }, 500);
                    }
                  }}
                  className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center font-black text-xl active:scale-90"
                >
                  -
                </button>
                <div className="flex-1 text-center text-3xl font-black text-emerald-600">{duration}</div>
                <button
                  onClick={() => {
                    const newDuration = duration + 1;
                    setDuration(newDuration);
                    // Tự động chuyển nếu đã có đủ thông tin
                    if (startDate && newDuration >= 1) {
                      setTimeout(() => {
                        setCurrentStep(3);
                      }, 500);
                    }
                  }}
                  className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center font-black text-xl active:scale-90"
                >
                  +
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Thành viên */}
      {currentStep === 3 && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-black text-gray-900">Thành viên</h2>
            <button
              onClick={() => {
                setMemberForm({
                  id: '',
                  name: '',
                  age: 18,
                  phone: '',
                  email: '',
                  emergencyContact: '',
                  healthConditions: '',
                  experienceLevel: 'Mới bắt đầu'
                });
                setEditingMemberIndex(null);
                setShowMemberForm(true);
              }}
              className="px-4 py-2 bg-emerald-600 text-white rounded-xl font-black text-xs"
            >
              + Thêm
            </button>
          </div>
          <div className="space-y-3">
            {members.map((member, idx) => (
              <Card key={member.id} className="p-4">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h4 className="font-black text-gray-900">{member.name}</h4>
                    <p className="text-xs text-gray-500 mt-1">Tuổi: {member.age} | {member.phone}</p>
                    <p className="text-[9px] text-gray-400 font-bold uppercase mt-1">{member.experienceLevel}</p>
                    {member.healthConditions && (
                      <p className="text-[9px] text-orange-600 mt-1">⚠️ {member.healthConditions}</p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => editMember(idx)} className="p-2 text-blue-500">✏️</button>
                    <button onClick={() => removeMember(idx)} className="p-2 text-red-500">✕</button>
                  </div>
                </div>
              </Card>
            ))}
            {members.length === 0 && (
              <Card className="text-center py-10 text-gray-400">
                <p className="font-bold">Chưa có thành viên nào</p>
                <p className="text-xs mt-2">Nhấn nút "+ Thêm" để thêm thành viên</p>
              </Card>
            )}
          </div>
        </div>
      )}

      {/* Step 4: Hướng dẫn viên */}
      {currentStep === 4 && (
        <div className="space-y-6">
          <h2 className="text-2xl font-black text-gray-900">Chọn hướng dẫn viên</h2>
          <div className="space-y-4">
            {MOCK_GUIDES.map(guide => (
              <Card
                key={guide.id}
                onClick={() => setSelectedGuide(guide)}
                className={`p-4 ${selectedGuide?.id === guide.id ? 'ring-2 ring-emerald-500' : ''}`}
              >
                <div className="flex gap-4">
                  <img src={guide.image} className="w-20 h-20 rounded-2xl object-cover" alt="" />
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-black text-gray-900">{guide.name}</h3>
                        <p className="text-[9px] font-black text-blue-600 uppercase tracking-widest">{guide.specialty}</p>
                      </div>
                      {selectedGuide?.id === guide.id && (
                        <div className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center">
                          <ICONS.Check className="w-4 h-4 text-white" />
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-[8px] bg-gray-100 px-2 py-0.5 rounded-full text-gray-500 font-black">★ {guide.rating}</span>
                      <span className="text-[8px] bg-gray-100 px-2 py-0.5 rounded-full text-gray-500 font-black">{guide.experienceYears}Y EXP</span>
                    </div>
                    <p className="text-xs text-gray-600 mb-2">{guide.bio}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-black text-emerald-600">
                        {new Intl.NumberFormat('vi-VN').format(guide.pricePerDay)}đ/ngày
                      </span>
                      {selectedGuide?.id === guide.id && duration > 0 && (
                        <span className="text-xs font-black text-gray-600">
                          Tổng: {new Intl.NumberFormat('vi-VN').format(guide.pricePerDay * duration)}đ
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            ))}
            <button
              onClick={() => setSelectedGuide(null)}
              className={`w-full p-4 rounded-2xl border-2 text-center ${
                selectedGuide === null ? 'border-emerald-500 bg-emerald-50' : 'border-gray-100 bg-white'
              }`}
            >
              <p className="font-black text-gray-900">Không cần hướng dẫn viên</p>
            </button>
          </div>
        </div>
      )}

      {/* Step 5: Review */}
      {currentStep === 5 && (
        <div className="space-y-6">
          <h2 className="text-2xl font-black text-gray-900">Xem lại kế hoạch</h2>
          
          {/* Tour Info */}
          <Card className="p-5">
            <h3 className="text-lg font-black text-gray-900 mb-3">Địa điểm</h3>
            <div className="flex gap-4">
              <img src={selectedTour?.image} className="w-24 h-24 rounded-2xl object-cover" alt="" />
              <div className="flex-1">
                <h4 className="font-black text-gray-900">{selectedTour?.name}</h4>
                <p className="text-xs text-gray-500">{selectedTour?.location}</p>
                <div className="flex items-center gap-2 mt-2">
                  <span className="px-2 py-1 bg-gray-100 rounded-full text-[9px] font-black">{selectedTour?.difficulty}</span>
                  <span className="text-[9px] font-black text-emerald-600">★ {selectedTour?.rating}</span>
                </div>
              </div>
            </div>
          </Card>

          {/* Time Info */}
          <Card className="p-5">
            <h3 className="text-lg font-black text-gray-900 mb-3">Thời gian</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Ngày khởi hành:</span>
                <span className="font-black text-gray-900">{new Date(startDate).toLocaleDateString('vi-VN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Số ngày:</span>
                <span className="font-black text-gray-900">{duration} ngày</span>
              </div>
            </div>
          </Card>

          {/* Members */}
          <Card className="p-5">
            <h3 className="text-lg font-black text-gray-900 mb-3">Thành viên ({members.length})</h3>
            <div className="space-y-2">
              {members.map(member => (
                <div key={member.id} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
                  <div>
                    <p className="font-bold text-gray-900">{member.name}</p>
                    <p className="text-xs text-gray-500">{member.experienceLevel}</p>
                  </div>
                  <span className="text-xs text-gray-400">{member.age} tuổi</span>
                </div>
              ))}
            </div>
          </Card>

          {/* Guide */}
          {selectedGuide && (
            <Card className="p-5">
              <h3 className="text-lg font-black text-gray-900 mb-3">Hướng dẫn viên</h3>
              <div className="flex gap-4">
                <img src={selectedGuide.image} className="w-16 h-16 rounded-xl object-cover" alt="" />
                <div className="flex-1">
                  <h4 className="font-black text-gray-900">{selectedGuide.name}</h4>
                  <p className="text-xs text-gray-500">{selectedGuide.specialty}</p>
                  <p className="text-sm font-black text-emerald-600 mt-2">
                    {new Intl.NumberFormat('vi-VN').format(selectedGuide.pricePerDay * duration)}đ ({duration} ngày)
                  </p>
                </div>
              </div>
            </Card>
          )}

          {/* Total Cost */}
          <Card className="p-5 bg-emerald-50 border-emerald-200">
            <div className="flex justify-between items-center">
              <span className="text-lg font-black text-gray-900">Tổng chi phí:</span>
              <span className="text-3xl font-outfit font-black text-emerald-600">
                {new Intl.NumberFormat('vi-VN').format(calculateTotalCost())}đ
              </span>
            </div>
            {selectedGuide && (
              <p className="text-xs text-gray-500 mt-2">
                Bao gồm: Hướng dẫn viên ({duration} ngày)
              </p>
            )}
          </Card>
        </div>
      )}

      {/* Member Form BottomSheet */}
      <BottomSheet isOpen={showMemberForm} onClose={() => { setShowMemberForm(false); setEditingMemberIndex(null); }} title={editingMemberIndex !== null ? 'Chỉnh sửa thành viên' : 'Thêm thành viên'}>
        <div className="space-y-4">
          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Họ và tên *</label>
            <input
              type="text"
              value={memberForm.name}
              onChange={(e) => setMemberForm({...memberForm, name: e.target.value})}
              className="w-full px-5 py-4 rounded-2xl bg-gray-50 border-none focus:ring-2 focus:ring-emerald-500 outline-none"
              placeholder="Nhập họ và tên"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Tuổi</label>
              <input
                type="number"
                value={memberForm.age}
                onChange={(e) => setMemberForm({...memberForm, age: parseInt(e.target.value) || 18})}
                min="1"
                max="100"
                className="w-full px-5 py-4 rounded-2xl bg-gray-50 border-none focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Số điện thoại *</label>
              <input
                type="tel"
                value={memberForm.phone}
                onChange={(e) => setMemberForm({...memberForm, phone: e.target.value})}
                className="w-full px-5 py-4 rounded-2xl bg-gray-50 border-none focus:ring-2 focus:ring-emerald-500 outline-none"
                placeholder="0901234567"
              />
            </div>
          </div>
          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Email</label>
            <input
              type="email"
              value={memberForm.email}
              onChange={(e) => setMemberForm({...memberForm, email: e.target.value})}
              className="w-full px-5 py-4 rounded-2xl bg-gray-50 border-none focus:ring-2 focus:ring-emerald-500 outline-none"
              placeholder="email@example.com"
            />
          </div>
          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Liên hệ khẩn cấp</label>
            <input
              type="tel"
              value={memberForm.emergencyContact}
              onChange={(e) => setMemberForm({...memberForm, emergencyContact: e.target.value})}
              className="w-full px-5 py-4 rounded-2xl bg-gray-50 border-none focus:ring-2 focus:ring-emerald-500 outline-none"
              placeholder="0901234567"
            />
          </div>
          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Mức độ kinh nghiệm</label>
            <div className="grid grid-cols-3 gap-2">
              {['Mới bắt đầu', 'Có kinh nghiệm', 'Chuyên nghiệp'].map(level => (
                <button
                  key={level}
                  onClick={() => setMemberForm({...memberForm, experienceLevel: level as any})}
                  className={`px-4 py-3 rounded-xl text-xs font-bold ${
                    memberForm.experienceLevel === level
                      ? 'bg-emerald-600 text-white'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Tình trạng sức khỏe (nếu có)</label>
            <input
              type="text"
              value={memberForm.healthConditions}
              onChange={(e) => setMemberForm({...memberForm, healthConditions: e.target.value})}
              className="w-full px-5 py-4 rounded-2xl bg-gray-50 border-none focus:ring-2 focus:ring-emerald-500 outline-none"
              placeholder="Ví dụ: Dị ứng phấn hoa, hen suyễn..."
            />
          </div>
          <button
            onClick={addOrUpdateMember}
            className="w-full bg-emerald-600 text-white py-5 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-emerald-100"
          >
            {editingMemberIndex !== null ? 'CẬP NHẬT' : 'THÊM THÀNH VIÊN'}
          </button>
        </div>
      </BottomSheet>

      {/* Navigation Buttons */}
      {currentStep > 1 && (
        <div className="fixed bottom-24 left-6 right-6 max-w-md mx-auto bg-white rounded-[2.5rem] p-4 shadow-2xl border border-gray-100 z-[60]">
          <div className="flex gap-3">
            {currentStep < 5 ? (
              <button
                onClick={nextStep}
                className="flex-1 bg-emerald-600 text-white py-4 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-emerald-100 active:scale-95 transition-all"
              >
                Tiếp theo
              </button>
            ) : (
              <button
                onClick={submitTripPlan}
                className="flex-1 bg-emerald-600 text-white py-4 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-emerald-100 active:scale-95 transition-all"
              >
                Hoàn tất
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
