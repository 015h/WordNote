import { useState, useEffect } from 'react';

import {
  setAdminCredentials,
  getAuthorizationHeader,
  clearAdminCredentials,
  hasAdminCredentials,
} from '../api/auth';

interface AdminLoginProps {
  onLoginSuccess: () => void;
  onLogout: () => void;
  isLoggedIn: boolean;
}

function AdminLogin({
  onLoginSuccess,
  onLogout,
  isLoggedIn,
}: AdminLoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isRestoringLogin, setIsRestoringLogin] = useState(true);


  useEffect(() => {
    let cancelled = false;

    const restoreLogin = async () => {
      if (!hasAdminCredentials()) {
        setIsRestoringLogin(false);
        return;
      }

      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8787'}/api/auth/check`,
          {
            method: 'POST',
            headers: getAuthorizationHeader(),
          }
        );

        if (cancelled) return;

        if (response.ok) {
          onLoginSuccess();
        } else {
          clearAdminCredentials();
        }
      } catch {
        if (!cancelled) {
          clearAdminCredentials();
        }
      } finally {
        if (!cancelled) {
          setIsRestoringLogin(false);
        }
      }
    };

    void restoreLogin();

    return () => {
      cancelled = true;
    };
  }, [onLoginSuccess]);


  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    setAdminCredentials(username, password);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8787'}/api/auth/check`,
        {
          method: 'POST',
          headers: getAuthorizationHeader(),
        }
      );

      if (!response.ok) {
        throw new Error('아이디 또는 비밀번호를 확인해 주세요.');
      }

      setPassword('');
      onLoginSuccess();
    } catch {
      clearAdminCredentials();
      setError('로그인에 실패했습니다. 아이디와 비밀번호를 확인해 주세요.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    clearAdminCredentials();
    setUsername('');
    setPassword('');
    setError('');
    onLogout();
  };

  if (isRestoringLogin) {
    return (
      <div className="admin-login">
        <span>로그인 확인 중...</span>
      </div>
    );
  }

  if (isLoggedIn) {
    return (
      <div className="admin-login">
        <span>관리자 로그인 상태</span>
        <button type="button" onClick={handleLogout}>
          로그아웃
        </button>
      </div>
    );
  }

  return (
    <form className="admin-login" onSubmit={handleLogin}>
      <input
        type="text"
        placeholder="관리자 아이디"
        value={username}
        onChange={(event) => setUsername(event.target.value)}
        required
      />

      <input
        type="password"
        placeholder="관리자 비밀번호"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        required
      />

      <button type="submit" disabled={loading}>
        {loading ? '로그인 중...' : '관리자 로그인'}
      </button>

      {error && <p className="admin-login-error">{error}</p>}
    </form>
  );
}

export default AdminLogin;
