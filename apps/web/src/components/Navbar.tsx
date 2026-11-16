import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';

export default function Navbar() {
  const { user, isLoggedIn, logout } = useAuth();
  const { unreadCount, notifications, markAllRead } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const dropRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setMenuOpen(false); setDropOpen(false); setNotifOpen(false); }, [location.pathname]);

  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setMenuOpen(false); setDropOpen(false); setNotifOpen(false); }
    };
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, []);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) setDropOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  function handleLogout() {
    logout();
    setDropOpen(false);
    navigate('/login');
  }

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        {/* Logo */}
        <Link to="/" className="navbar-logo">
          <span className="logo-icon" aria-hidden="true">↗</span>
          <span className="logo-text">TripMind <small>AI</small></span>
        </Link>

        {/* Desktop Nav Links */}
          <div className="navbar-links">
            <NavLink to="/" end className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Trang chủ</NavLink>
            <NavLink to="/explore" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Khám phá</NavLink>
            <NavLink to="/trips" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Chuyến đi</NavLink>
            <NavLink to="/hotels" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Khách sạn</NavLink>
            <NavLink to="/restaurants" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Ăn uống</NavLink>
          </div>

        {/* Right side */}
        <div className="navbar-right">
          {isLoggedIn ? (
            <>
              {/* Notifications */}
              <div className="notif-wrap" ref={notifRef}>
                <button
                  className="icon-btn"
                  onClick={() => { setNotifOpen((o) => !o); setDropOpen(false); if (!notifOpen) markAllRead(); }}
                  aria-label="Thông báo"
                  aria-expanded={notifOpen} aria-controls="notifications-menu"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></svg>
                  {unreadCount > 0 && <span className="badge">{unreadCount}</span>}
                </button>
                {notifOpen && (
                  <div id="notifications-menu" className="dropdown notif-dropdown">
                    <div className="dropdown-header">Thông báo</div>
                    {notifications.length === 0 ? (
                      <div className="dropdown-empty">Chưa có thông báo</div>
                    ) : (
                      notifications.slice(0, 8).map((n) => (
                        <div key={n.id} className={`notif-item ${n.type}`}>
                          <span className="notif-icon">
                            {n.type === 'success' ? '✅' : n.type === 'warning' ? '⚠️' : 'ℹ️'}
                          </span>
                          <span>{n.message}</span>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>

              {/* User avatar dropdown */}
              <div className="avatar-wrap" ref={dropRef}>
                <button className="avatar-btn" onClick={() => { setDropOpen((o) => !o); setNotifOpen(false); }} aria-label={`Tài khoản ${user?.name}`} aria-expanded={dropOpen} aria-controls="profile-menu">
                  <div className="avatar">{(user?.name?.[0] || 'U').toUpperCase()}</div>
                  <span className="avatar-name">{user?.name}</span>
                  <span className="chevron">▾</span>
                </button>
                {dropOpen && (
                  <div id="profile-menu" className="dropdown user-dropdown">
                    <Link to="/profile" className="dropdown-item" onClick={() => setDropOpen(false)}>
                      👤 Hồ sơ
                    </Link>
                    <Link to="/trips" className="dropdown-item" onClick={() => setDropOpen(false)}>
                      🗺️ Chuyến đi của tôi
                    </Link>
                    <Link to="/favorites" className="dropdown-item">♡ Yêu thích</Link>
                    <Link to="/transport" className="dropdown-item">↗ Di chuyển</Link>
                    <div className="dropdown-divider" />
                    <button className="dropdown-item danger" onClick={handleLogout}>
                      🚪 Đăng xuất
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="auth-btns">
              <Link to="/login" className="btn-ghost">Đăng nhập</Link>
              <Link to="/register" className="btn-primary-sm">Đăng ký</Link>
            </div>
          )}

          {/* Hamburger */}
          <button className="hamburger" onClick={() => setMenuOpen((o) => !o)} aria-label={menuOpen ? 'Đóng menu' : 'Mở menu'} aria-expanded={menuOpen} aria-controls="mobile-navigation">
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div id="mobile-navigation" className="mobile-menu">
          <NavLink to="/create-trip" className="mobile-link" onClick={() => setMenuOpen(false)}>✧ Tạo chuyến đi</NavLink>
          <NavLink to="/restaurants" className="mobile-link" onClick={() => setMenuOpen(false)}>♨ Ăn uống</NavLink>
          <NavLink to="/transport" className="mobile-link" onClick={() => setMenuOpen(false)}>↗ Thuê xe & di chuyển</NavLink>
          {isLoggedIn ? (
            <>
              <NavLink to="/" end className="mobile-link" onClick={() => setMenuOpen(false)}>🏠 Trang chủ</NavLink>
              <NavLink to="/explore" className="mobile-link" onClick={() => setMenuOpen(false)}>🔍 Khám phá</NavLink>
              <NavLink to="/trips" className="mobile-link" onClick={() => setMenuOpen(false)}>🗺️ Chuyến đi</NavLink>
              <NavLink to="/hotels" className="mobile-link" onClick={() => setMenuOpen(false)}>🏨 Khách sạn</NavLink>
              <NavLink to="/favorites" className="mobile-link" onClick={() => setMenuOpen(false)}>❤️ Yêu thích</NavLink>
              <NavLink to="/profile" className="mobile-link" onClick={() => setMenuOpen(false)}>👤 Hồ sơ</NavLink>
              <button className="mobile-link danger" onClick={handleLogout}>🚪 Đăng xuất</button>
            </>
          ) : (
            <>
              <Link to="/explore" className="mobile-link">Khám phá</Link>
              <Link to="/hotels" className="mobile-link">Khách sạn</Link>
              <Link to="/login" className="mobile-link" onClick={() => setMenuOpen(false)}>Đăng nhập</Link>
              <Link to="/register" className="mobile-link" onClick={() => setMenuOpen(false)}>Đăng ký</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
