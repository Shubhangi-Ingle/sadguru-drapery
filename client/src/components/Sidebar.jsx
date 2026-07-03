import './Sidebar.css';

function Sidebar({ page, setPage, onLogout }) {
  const navItems = [
    { key: 'dashboard', label: 'Dashboard' },
    { key: 'billing', label: 'Billing' },
    { key: 'inventory', label: 'Inventory' },
    { key: 'history', label: 'History' },
  ];

  return (
    <div className="sd-sidebar">
      <div className="sd-brand" style={{ padding: '0 10px 22px', borderBottom: '1px solid rgba(255,255,255,0.12)', marginBottom: '16px' }}>
        <h2 style={{ color: 'white', fontSize: '19px', lineHeight: 1.2 }}>Sadguru Drapery</h2>
        <div style={{ fontSize: '11px', color: '#B8C4C1', letterSpacing: '0.08em', textTransform: 'uppercase', marginTop: '4px' }}>
          Billing &amp; Rentals
        </div>
      </div>

      {navItems.map(item => (
        <button
          key={item.key}
          className="sd-nav-item"
          onClick={() => setPage(item.key)}
          style={{
            display: 'block',
            width: '100%',
            textAlign: 'left',
            padding: '11px 12px',
            borderRadius: '8px',
            marginBottom: '2px',
            border: 'none',
            fontSize: '14.5px',
            fontWeight: page === item.key ? 600 : 500,
            background: page === item.key ? 'var(--marigold)' : 'transparent',
            color: page === item.key ? 'var(--teal-dark)' : '#D9DED9',
          }}
        >
          {item.label}
        </button>
      ))}

      <div className="sd-spacer" />

      <button
        className="sd-nav-item"
        onClick={onLogout}
        style={{
          display: 'block',
          width: '100%',
          textAlign: 'left',
          padding: '11px 12px',
          borderRadius: '8px',
          border: 'none',
          fontSize: '14.5px',
          fontWeight: 500,
          background: 'transparent',
          color: '#E4B3B3',
        }}
      >
        Logout
      </button>
    </div>
  );
}

export default Sidebar;