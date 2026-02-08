import React from 'react';
import { cn } from '../../utils/cn';

const GlassCard = ({ children, className, ...props }) => {
  return (
    <div 
      className={cn(
        "glass-panel rounded-2xl p-6 transition-all duration-300",
        className
      )} 
      {...props}
    >
      {children}
    </div>
  );
};

export default GlassCard;
