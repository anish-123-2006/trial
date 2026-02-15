import React from 'react';
import SponsorsSection from '../../../components/sponsors/SponsorsSection';
import styles from './Sponsors.module.css';

/**
 * MAYAVERSE - Sponsors Page (Pact Chamber)
 * 
 * Now features an immersive 3D Cinematic Carousel.
 */

const Sponsors = () => {
  return (
    <div className={styles.sponsorsPage} style={{ height: '100vh', overflow: 'hidden', background: '#000' }}>
      <SponsorsSection />
    </div>
  );
};

export default Sponsors;