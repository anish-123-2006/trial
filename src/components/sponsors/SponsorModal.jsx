import React from 'react';
import { X } from 'lucide-react';
import './sponsors.css';

const SponsorModal = ({ sponsor, onClose }) => {
    if (!sponsor) return null;

    return (
        <div className="sponsor-modal-overlay" onClick={onClose}>
            <div className="sponsor-modal" onClick={e => e.stopPropagation()}>
                <button className="modal-close" onClick={onClose}>
                    <X size={24} />
                </button>

                <div className="modal-content">
                    <div style={{ marginBottom: '2rem' }}>
                        {sponsor.logo ? (
                            <img
                                src={sponsor.logo}
                                alt={sponsor.name}
                                style={{ maxHeight: '120px', display: 'block', margin: '0 auto' }}
                            />
                        ) : (
                            <h2 style={{ fontSize: '3rem', color: 'var(--highlight-color)', textShadow: '0 0 20px var(--highlight-color)' }}>
                                {sponsor.name}
                            </h2>
                        )}
                    </div>

                    <h3 style={{ fontSize: '2rem', marginBottom: '1rem', color: '#fff', letterSpacing: '2px', textTransform: 'uppercase' }}>
                        {sponsor.name}
                    </h3>

                    {/* Tier Badge */}
                    <div className={`tier-badge ${sponsor.tier ? sponsor.tier.toLowerCase() : ''}`}>
                        {sponsor.tier} SPONSOR
                    </div>

                    <p style={{ color: '#ddd', lineHeight: '1.8', marginBottom: '2rem', fontSize: '1rem', maxWidth: '80%', margin: '0 auto 2rem auto' }}>
                        {sponsor.description || "Proud partner of Mayaverse Tech Fest."}
                    </p>

                    <a
                        href={sponsor.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="modal-visit-btn"
                    >
                        Visit Website
                    </a>
                </div>
            </div>
        </div>
    );
};

export default SponsorModal;
