import AdminLogin from './AdminLogin';

interface HeaderProps {
  activeLabel: string | undefined;
  isAdminLoggedIn: boolean;
  onLoginSuccess: () => void;
  onLogout: () => void;
}

function Header({
  activeLabel,
  isAdminLoggedIn,
  onLoginSuccess,
  onLogout,
}: HeaderProps) {
  return (
    <header className="topbar">
      <div className="breadcrumb">
        WordNote / {activeLabel}
      </div>

      <div className="topbar-right">
        <AdminLogin
          isLoggedIn={isAdminLoggedIn}
          onLoginSuccess={onLoginSuccess}
          onLogout={onLogout}
        />
        {/* <span className="user-avatar">U</span>
        <span>방문자</span> */}
      </div>
    </header>
  );
}

export default Header;
