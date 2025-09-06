import React from 'react';

const LoadingSpinner: React.FC = () => {
  return (
    <div className="flex justify-center items-center p-8">
      <div className="relative">
        <div className="w-12 h-12 rounded-full border-4 border-gray-600"></div>
        <div className="w-12 h-12 rounded-full border-4 border-cyan-400 border-t-transparent animate-spin absolute top-0"></div>
      </div>
    </div>
  );
};

export default LoadingSpinner;