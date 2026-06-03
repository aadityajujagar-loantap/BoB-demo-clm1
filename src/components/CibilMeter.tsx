import vantagePic from "../assets/vantage.svg";
import { cn, assetPath } from "@/lib/utils";

interface CibilMeterProps {
  score: number | string | null;
  reportDate: string;
  className?: string;
  hideTitle?: boolean;
  title?: string;
}

const getScoreMeta = (score: number) => {
  if (score === 0) return { label: "Not available", color: "#9ca3af" };
  if (score >= 750) return { label: "Excellent", color: "#16a34a" };
  if (score >= 700) return { label: "Good", color: "#22c55e" };
  if (score >= 650) return { label: "Fair", color: "#f59e0b" };
  return { label: "Poor", color: "#ef4444" };
};

const CibilMeter: React.FC<CibilMeterProps> = ({ score, reportDate, className, hideTitle, title }) => {
  const numericScore =
    typeof score === "string" ? parseInt(score) || 0 : score || 0;

  const progress = numericScore > 0 ? Math.min(numericScore / 850, 1) : 0;
  const angle = -117 + progress * 234;

  const { label, color } = getScoreMeta(numericScore);

  const bgPath =
    "M98.8963 82.045C100.776 83.2256 103.27 82.6812 104.332 80.7328C108.394 73.2859 110.662 64.9942 110.934 56.5047C111.25 46.6824 108.882 36.9573 104.08 28.349C99.2776 19.7408 92.2177 12.5667 83.6403 7.57888C75.063 2.59107 65.2842 -0.0266551 55.3294 0.000204573C45.3745 0.0270642 35.6104 2.69752 27.0608 7.73154C18.5112 12.7656 11.4911 19.9777 6.73665 28.6117C1.9822 37.2457 -0.331458 46.9835 0.038281 56.8039C0.357856 65.292 2.67192 73.5716 6.77466 80.9967C7.84789 82.939 10.3446 83.4697 12.2172 82.279C14.1212 81.0683 14.6523 78.5425 13.5901 76.5519C10.292 70.3707 8.43112 63.5217 8.16697 56.5057C7.85144 48.125 9.82588 39.815 13.8833 32.4468C17.9406 25.0787 23.9315 18.924 31.2276 14.628C38.5237 10.332 46.8563 8.05311 55.3516 8.03019C63.8469 8.00727 72.192 10.2412 79.5118 14.4977C86.8316 18.7542 92.8564 24.8766 96.9545 32.2227C101.053 39.5688 103.073 47.8681 102.804 56.2503C102.579 63.2675 100.756 70.1264 97.492 76.3252C96.4408 78.3217 96.9857 80.8447 98.8963 82.045Z";

  const meterColor = "#0089CF";

  return (
    <div className={cn("bg-white rounded-xl border border-gray-200 px-3 py-4 shadow-sm", className)}>

      {!hideTitle && (
        <h3 className="text-xs font-bold text-gray-700 mb-1 text-center uppercase tracking-wider">
          CIBIL Score
        </h3>
      )}

      <div className="relative flex flex-col items-center justify-center">
        <svg viewBox="0 0 111 83" className="w-[110px] my-1 overflow-visible">
          <path d={bgPath} fill="#D5ECF7" />

          <path
            pathLength="100"
            d="M 10.18 78.6 A 50.85 50.85 0 1 1 100.82 78.6"
            fill="none"
            stroke={meterColor}
            strokeWidth="8.3"
            strokeLinecap="round"
            strokeDasharray={`${progress * 100} 100`}
            style={{ transition: "stroke-dasharray 1s ease-out" }}
          />

          {Array.from({ length: 15 }).map((_, i) => {
            const tickAngle = -117 + (i / 14) * 234;
            const isMajor = i % 2 === 0;

            return (
              <line
                key={i}
                x1="55.5"
                y1={isMajor ? "13" : "14"}
                x2="55.5"
                y2="18"
                stroke="#0089CF"
                strokeWidth="0.5"
                transform={`rotate(${tickAngle}, 55.5, 55.5)`}
              />
            );
          })}

          <g transform={`rotate(${angle - 30.1}, 55.5, 55.5)`}>
            <g transform="translate(51.10, 24.9)">
              <path
                d="M22.1085 0.000280766L8.84942 33.1279L-0.000305079 28.0082L22.1085 0.000280766Z"
                fill="url(#needleGradient)"
              />
            </g>
          </g>

          <g transform="translate(46.5, 46.5)">
            <circle cx="8.5" cy="8.5" r="8.5" fill="#0089CF" />
          </g>

          <defs>
            <linearGradient
              id="needleGradient"
              x1="22.1085"
              y1="0"
              x2="4.42456"
              y2="30.568"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#0089CF" />
              <stop offset="1" stopColor="#0089CF" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>

        <div className="mt-1 text-center w-full">
          {numericScore > 0 ? (
            <>
              <p className="text-[11px] font-bold text-gray-800">
                Score:
                <span className="ml-1" style={{ color }}>
                  {numericScore}
                </span>
              </p>
              <p className="text-[10px] font-bold" style={{ color }}>
                {label}
              </p>
            </>
          ) : (
            <p className="text-[11px] font-bold text-gray-500">
              Not Reported
            </p>
          )}
        </div>
      </div>

      {/* CIBIL RANGE BAR */}
      <div className="relative flex justify-center mt-3">
        <img src={assetPath("/images/meterScoreCibil.svg")} className="w-[160px]" />

        {/* score left */}
        {/* {numericScore > 0 && (
          <span className="absolute left-4 top-0 text-[10px] font-bold text-[#F2988C]">
            {numericScore}/850
          </span>
        )} */}
      </div>

      <div className="flex flex-col items-center mt-0">
        <img src={vantagePic} alt="" className="mx-auto w-[150px] mb-1" />
        
        <div className="mt-1 border-t w-full pt-1 border-gray-100 flex justify-center items-center gap-1.5 text-[10px] text-gray-500 text-center">
          <span className="whitespace-nowrap uppercase tracking-tighter opacity-70">Report Date:</span>
          <span className="font-bold text-gray-700 whitespace-nowrap"> 
            { reportDate ? new Date(reportDate).toLocaleDateString("en-GB") : "-" }
          </span>
        </div>
      </div>

    </div>
  );
};

export default CibilMeter;