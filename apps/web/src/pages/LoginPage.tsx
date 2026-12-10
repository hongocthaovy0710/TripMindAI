import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mode, setMode] = useState<'login' | 'register'>(location.pathname === '/register' ? 'register' : 'login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const address = email.trim();
    setError('');
    setBusy(true);
    try {
      const res =
        mode === 'register'
          ? await api.register(address, password, name.trim())
          : await api.login(address, password);
      login(res.token, address, mode === 'register' ? name.trim() || undefined : undefined);
      navigate('/');
    } catch (err) {
      setError(err instanceof TypeError || err instanceof SyntaxError
        ? 'Chưa kết nối được dịch vụ tài khoản. Vui lòng thử lại.'
        : (err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-hero-text">
          <Link to="/" className="auth-logo">🧠✈️ TripMind AI</Link>
          <h1>Tài khoản TripMind AI</h1>
          <p>Bạn cũng có thể lên lịch và lưu chuyến đi trên trình duyệt này khi chưa đăng nhập.</p>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-card">
          <div className="auth-tabs">
            <button
              className={mode === 'login' ? 'auth-tab active' : 'auth-tab'}
              aria-pressed={mode === 'login'}
              disabled={busy}
              onClick={() => { setMode('login'); setError(''); }}
            >
              Đăng nhập
            </button>
            <button
              className={mode === 'register' ? 'auth-tab active' : 'auth-tab'}
              aria-pressed={mode === 'register'}
              disabled={busy}
              onClick={() => { setMode('register'); setError(''); }}
            >
              Đăng ký
            </button>
          </div>

          <form onSubmit={submit} className="auth-form">
            {mode === 'register' && (
              <div className="form-group">
                <label htmlFor="auth-name">Tên của bạn</label>
                <input
                  id="auth-name"
                  type="text"
                  autoComplete="name"
                  placeholder="Nguyễn Văn A"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            )}
            <div className="form-group">
              <label htmlFor="auth-email">Email</label>
              <input
                id="auth-email"
                type="email"
                autoComplete="username"
                placeholder="email@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="auth-password">Mật khẩu {mode === 'register' && <span className="hint">(tối thiểu 8 ký tự)</span>}</label>
              <div className="auth-password-field">
              <input
                id="auth-password"
                type={passwordVisible ? 'text' : 'password'}
                autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                placeholder="••••••••"
                value={password}
                minLength={mode === 'register' ? 8 : undefined}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
                <button type="button" className="btn-text-sm" aria-controls="auth-password" onClick={() => setPasswordVisible(value => !value)}>
                  {passwordVisible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                </button>
              </div>
            </div>

            {error && <div className="form-error" role="alert">{error}</div>}

            <button type="submit" className="btn-auth" disabled={busy}>
              {busy ? 'Đang xử lý...' : mode === 'register' ? '🚀 Tạo tài khoản' : '→ Đăng nhập'}
            </button>
          </form>

          <p className="auth-switch">
            {mode === 'login' ? 'Chưa có tài khoản? ' : 'Đã có tài khoản? '}
            <button disabled={busy} onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>
              {mode === 'login' ? 'Đăng ký ngay' : 'Đăng nhập'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
