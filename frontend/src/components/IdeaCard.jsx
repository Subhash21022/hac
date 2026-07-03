import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

export default function IdeaCard({ idea }) {
  const cardRef = useRef(null);

  useEffect(() => {
    // Mount animation
    gsap.fromTo(cardRef.current, 
      { opacity: 0, y: 30, scale: 0.95 },
      { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: "back.out(1.5)" }
    );
  }, []);

  return (
    <div 
      ref={cardRef} 
      className="glass" 
      id={`idea-card-${idea.id}`}
      style={{
        padding: '20px',
        borderRadius: '16px',
        width: '280px',
        marginBottom: '20px',
        position: 'relative',
        zIndex: 2,
        transition: 'transform 0.2s',
        cursor: 'default'
      }}
      onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
        <h3 style={{ fontSize: '1.125rem', fontWeight: '600', margin: 0 }}>{idea.title}</h3>
        <span style={{ 
          fontSize: '0.75rem', 
          background: 'rgba(255,255,255,0.1)', 
          padding: '4px 8px', 
          borderRadius: '12px',
          color: 'var(--text-secondary)'
        }}>
          {idea.status}
        </span>
      </div>
      
      {idea.description && (
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '12px', lineHeight: '1.5' }}>
          {idea.description}
        </p>
      )}
      
      <div style={{ fontSize: '0.75rem', color: 'var(--accent)', fontWeight: '500' }}>
        #{idea.category}
      </div>
    </div>
  );
}
