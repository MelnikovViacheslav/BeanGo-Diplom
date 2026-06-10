import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer style={{ borderTop: '1px solid rgba(0,0,0,0.05)', marginTop: '2rem' }}>
      <div className="container" style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', fontSize: 13, opacity: 0.8 }}>
        <span>© {new Date().getFullYear()} BeanGo</span>
      </div>
    </footer>
  );
};

export default Footer;