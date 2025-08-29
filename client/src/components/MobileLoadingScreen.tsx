import { useEffect, useState } from 'react';

export function MobileLoadingScreen() {
  const [showSlowWarning, setShowSlowWarning] = useState(false);

  useEffect(() => {
    // Show slow connection warning after 3 seconds
    const timer = setTimeout(() => {
      setShowSlowWarning(true);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="fixed inset-0 bg-white z-50 flex flex-col items-center justify-center">
      <div className="text-center">
        {/* A-SAFE Logo */}
        <div className="mb-8">
          <div className="inline-flex items-center">
            <div className="bg-yellow-500 w-16 h-16 rounded-lg flex items-center justify-center">
              <span className="text-black font-bold text-2xl">A</span>
            </div>
            <span className="ml-3 text-2xl font-bold text-black">A-SAFE</span>
          </div>
        </div>

        {/* Loading spinner */}
        <div className="mb-4">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-yellow-500 mx-auto"></div>
        </div>

        {/* Loading text */}
        <p className="text-gray-600 mb-2">Loading A-SAFE ENGAGE</p>
        
        {/* Slow connection warning */}
        {showSlowWarning && (
          <div className="mt-4 text-sm text-gray-500">
            <p>Taking longer than expected...</p>
            <p className="mt-1">Please check your connection</p>
          </div>
        )}
      </div>
    </div>
  );
}