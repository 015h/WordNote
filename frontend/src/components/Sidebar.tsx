interface Menu {
  id: string;
  icon: string;
  label: string;
}

interface SidebarProps {
  menus: Menu[];
  activeMenu: string;
  setActiveMenu: (menuId: string) => void;
}

function Sidebar({
  menus,
  activeMenu,
  setActiveMenu,
}: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">W</div>
        <div>
          <h1>WordNote</h1>
          <span>ENGLISH VOCABULARY</span>
        </div>
      </div>

      <div className="menu-title">MENU</div>

      <nav className="navigation">
        {menus.map((menu) => (
          <button
            key={menu.id}
            className={`nav-item ${
              activeMenu === menu.id ? 'active' : ''
            }`}
            onClick={() => setActiveMenu(menu.id)}
          >
            <span className="nav-icon">{menu.icon}</span>
            {menu.label}
            {menu.id === 'print' && (
              <span className="new-label">NEW</span>
            )}
          </button>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-help">
          <div className="help-icon">?</div>
          <strong>WordNote 이용 안내</strong>
          <p>단어를 효율적으로 암기하고 관리해 보세요.</p>
        </div>

        <div className="version">WordNote v1.0</div>
      </div>
    </aside>
  );
}

export default Sidebar;
