import React from 'react';
import './sponsors.css';

const SponsorPillar = ({ 
  item, 
  index, 
  total, 
  active, 
  onClick 
}) => {
  // Calculate the rotation angle for this pillar
  // We place them in a circle: 360 / total * index
  const theta = (360 / total) * index;
  
  // Inline styles to position it in the 3D ring
  const style = {
    '--pillar-transform': `rotateY(${theta}deg) translateZ(var(--carousel-radius))`,
    transform: `rotateY(${theta}deg) translateZ(var(--carousel-radius))`
  };

  return (
    <div 
      className={`pillar-container ${active ? 'active' : ''}`}
      style={style}
      onClick={() => active && onClick(item)}
    >
      <img 
        src="/pillar.png" 
        alt="Sponsor Pillar" 
        className="pillar-image"
      />
      
      <div className="sponsor-logo-overlay">
        {item.logo ? (
          <img src={item.logo} alt={item.name} className="sponsor-logo-img" />
        ) : (
          <div className="logo-placeholder" style={{ fontSize: '2rem', padding: '10px' }}>
            {item.name.charAt(0)}
          </div>
        )}
        <div className="sponsor-name-text">{item.name}</div>
      </div>
    </div>
  );
};

export default SponsorPillar;
