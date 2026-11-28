interface HeaderProps {
  activeLabel: string | undefined;
}

function Header({ activeLabel }: HeaderProps) {
  return (
    <header className="topbar">
      <div className="breadcrumb">
        WordNote / {activeLabel}
      </div>

      <div className="topbar-right">
        <span className="user-avatar">U</span>
        <span>방문자</span>
      </div>
    </header>
  );
}

export default Header;
