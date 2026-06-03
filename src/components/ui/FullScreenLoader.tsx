import React from "react";
import { Loader2 } from "lucide-react";

const FullScreenLoader: React.FC = () => {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-white z-[9999]">
      <div className="flex flex-col items-center space-y-4">
        <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
        <p className="text-gray-500 font-medium animate-pulse">Initializing Dashboard...</p>
      </div>
    </div>
  );
};

export default FullScreenLoader;
