import React from 'react';

interface NeonCardProps {
  children: React.ReactNode;
  className?: string;
  glowColor?: 'cyan' | 'pink' | 'green' | 'purple';
  onClick?: () => void;
}

const NeonCard: React.FC<NeonCardProps> = ({ 
  children, 
  className = '', 
  glowColor = 'cyan',
  onClick 
}) => {
  const glowClasses = {
    cyan: 'border-cyan-500/50 bg-gray-800/50 hover:border-cyan-400 hover:shadow-lg hover:shadow-cyan-500/25',
    pink: 'border-pink-500/50 bg-gray-800/50 hover:border-pink-400 hover:shadow-lg hover:shadow-pink-500/25',
    green: 'border-green-500/50 bg-gray-800/50 hover:border-green-400 hover:shadow-lg hover:shadow-green-500/25',
    purple: 'border-purple-500/50 bg-gray-800/50 hover:border-purple-400 hover:shadow-lg hover:shadow-purple-500/25',
  };

  return (
    <div
      className={`
        border backdrop-blur-sm rounded-lg p-6 transition-all duration-300
        ${glowClasses[glowColor]}
        ${onClick ? 'cursor-pointer' : ''}
        ${className}
      `}
      onClick={onClick}
    >
      {children}
    </div>
  );
};

export default NeonCard;