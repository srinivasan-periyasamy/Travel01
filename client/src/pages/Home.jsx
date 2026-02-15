import React from 'react';
import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="hero-section">
      <div className="hero-gradient" />
      <div className="container hero-content">
        <h1 className="hero-title">
          Discover Your Next Journey
        </h1>
        <p className="hero-subtitle">
          Book travel packages with ease. No payment required at checkout — confirm your trip and we&apos;ll take care of the rest.
        </p>
        <Link to="/packages" className="btn btn-primary hero-cta">Browse Packages</Link>
      </div>
    </div>
  );
}
