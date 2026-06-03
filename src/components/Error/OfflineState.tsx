import Layout from "../Layout";
import { assetPath } from "@/lib/utils";

interface OfflineStateProps {
  onRetry?: () => void;
}

export function OfflineState({ onRetry }: OfflineStateProps) {
  const handleRetry = () => {
    if (onRetry) {
      onRetry();
    } else {
    }
  };

  return (
    <Layout>
      <div className="flex items-center justify-center min-h-[500px] p-8">
      <div className=" max-w-[500px] w-full p-12">
        <div className="flex flex-col items-center text-center">
          {/* Illustration */}
          <div className="mb-8">
            <img src={assetPath("/error/offline.png")} alt="Offline Illustration" />
          </div>

          {/* Content */}
          <h2 className="font-['Poppins:Bold',sans-serif] text-[24px] text-[#1d2d3e] mb-3">
            Oops! You're Offline
          </h2>
          <p className="font-['Poppins:Regular',sans-serif] text-[14px] text-[#62748e] mb-8 leading-relaxed">
            It looks like you're not connected to the internet. Check your Wi-Fi or mobile data and try again once you're back online.
          </p>

          {/* Action Button */}
          <button
            onClick={handleRetry}
            className="bg-[#00a8ff] hover:bg-[#0089cf] text-white font-['Poppins:SemiBold',sans-serif] text-[14px] px-8 py-3 rounded-lg transition-colors duration-200 shadow-md"
          >
            Retry Connection
          </button>
        </div>
      </div>
    </div>
    </Layout>

  );
}
