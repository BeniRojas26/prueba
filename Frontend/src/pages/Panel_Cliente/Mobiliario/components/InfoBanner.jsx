import React from 'react';
import { Info } from 'lucide-react';

export default function InfoBanner({ message }) {
  return (
    <div className="info-banner">
      <Info size={18} className="info-banner-icon" />
      <p>{message}</p>
    </div>
  );
}
