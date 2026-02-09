import React from 'react';
import { cn } from '../../utils/cn';

const StatusBadge = ({ status }) => {
  const styles = {
    pending: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
    preparing: "bg-purple-500/10 text-purple-500 border-purple-500/20",
    ready: "bg-green-500/10 text-green-500 border-green-500/20",
    delivered: "bg-primary-500/10 text-primary-500 border-primary-500/20",
    cancelled: "bg-red-500/10 text-red-500 border-red-500/20",
    // Mappings for safety (if legacy data exists)
    confirmed: "bg-purple-500/10 text-purple-500 border-purple-500/20", 
    completed: "bg-primary-500/10 text-primary-500 border-primary-500/20",
  };

  const formattedStatus = status?.toLowerCase() || 'default';
  const statusStyle = styles[formattedStatus] || "bg-gray-500/10 text-gray-400 border-gray-500/20";

  return (
    <span className={cn(
      "px-2.5 py-0.5 rounded-full text-xs font-medium border uppercase tracking-wide",
      statusStyle
    )}>
      {status}
    </span>
  );
};

export default StatusBadge;
