import React from 'react';
import { cn } from '../../utils/cn';

const StatusBadge = ({ status }) => {
  const styles = {
    pending: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
    confirmed: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    completed: "bg-green-500/10 text-green-400 border-green-500/20",
    cancelled: "bg-red-500/10 text-red-400 border-red-500/20",
    active: "bg-green-500/10 text-green-400 border-green-500/20",
    inactive: "bg-gray-500/10 text-gray-400 border-gray-500/20",
    published: "bg-primary-500/10 text-primary-400 border-primary-500/20",
    draft: "bg-gray-500/10 text-gray-400 border-gray-500/20",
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
