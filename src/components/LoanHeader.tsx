import { Copy, CheckCircle2 } from 'lucide-react';
import { Badge } from './ui/badge';
import CibilMeter from './CibilMeter';
import { mask, assetPath } from '@/lib/utils';
import { toast } from 'sonner';

interface LoanHeaderProps {
  data: any;
}

export function LoanHeader({ data }: LoanHeaderProps) {
  const d = data?.data;
  const disbursements = d?.disbursements;
  const appId = d?.loan_account_number || d?.app_id || "-";
  const appliedOn = d?.bank_loan_date ? new Date(d.bank_loan_date).toLocaleDateString("en-GB") : "-";
  const productType = d?.product_type ? d?.product_type?.split("_").map((e: any) => e.charAt(0).toUpperCase() + e.slice(1)).join(" "): "-";

  const handleCopy = () => {
    if (appId !== "-") {
      navigator.clipboard.writeText(appId);
      toast.success("Application ID copied to clipboard!");
    }
  };

  const calculateAge = (dobString?: string | null) => {
    if (!dobString) return "-";
    const birthDate = new Date(dobString);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age > 0 ? `${age} Years` : "-";
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 px-5 mb-4 flex items-center justify-evenly gap-0">

      {/* ── BLOCK 1: Profile pic + Name + App ID ── */}
      <div className="flex flex-col items-center gap-4 py-4 w-[200px]">
        {/* Avatar */}
        <div className="relative">
          <div className="w-16 h-16 rounded-full border-2 border-[#0089CF]/20 p-0.5 flex-shrink-0">
            <div className="w-full h-full rounded-full overflow-hidden bg-gray-100">
              <img
                src={assetPath("/images/male.svg")}
                alt="Profile"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2">
            <Badge className="bg-[#E7F9F0] text-[#10B981] hover:bg-[#E7F9F0] border-none px-2 py-0 flex items-center gap-1 text-[9px] font-bold whitespace-nowrap shadow-sm">
              <div className="w-1 h-1 rounded-full bg-[#10B981]" />
              KYC
            </Badge>
          </div>
        </div>

        <div className="flex flex-col items-center">
          {/* Name */}
          <h1 className="text-sm font-bold text-gray-900 flex items-center gap-1.5 mt-1 text-center leading-tight">
            {d?.customer_name || "-"}
            <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981] fill-[#E7F9F0] flex-shrink-0" />
          </h1>

          {/* App ID + Meta */}
          <div className="flex flex-col items-center gap-1.5 mt-2 w-[120%]">
            <div className="flex items-center justify-between w-full gap-2 bg-blue-50/60 px-3 py-1 rounded-md border border-blue-100/50">
              <span className="text-[9px] font-bold text-blue-400 uppercase tracking-wider">App ID</span>
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-bold text-gray-900">{appId}</span>
                <button onClick={handleCopy} className="text-gray-300 hover:text-blue-500 transition-colors">
                  <Copy className="w-2.5 h-2.5" />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between w-full bg-gray-50 px-2.5 py-1 rounded-md border border-gray-100">
              <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">Applied</span>
              <span className="text-[11px] font-bold text-gray-900">{appliedOn}</span>
            </div>

            <div className="flex items-center justify-between w-full bg-gray-50 px-2.5 py-1 rounded-md border border-gray-100">
              <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">Product</span>
              <span className="text-[11px] font-bold text-gray-900 truncate max-w-[110px] text-right">
                {productType}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Divider 1 ── */}
      <div className="w-px self-stretch bg-gray-100 my-3 flex-shrink-0" />

      {/* ── BLOCK 2: Contact Details ── */}
      <div className="flex flex-col items-start justify-start gap-y-1 self-center py-2">
        <HeaderDetailRow imgSrc={assetPath("/images/icons/phoneNoIcon.svg")} label="Phone No" value={d?.mobile_number || "-"} color="blue" />
        <HeaderDetailRow imgSrc={assetPath("/images/icons/emailIcon.svg")} label="Email" value={d?.email || "-"} color="red" />
        <HeaderDetailRow imgSrc={assetPath("/images/icons/panIcon.svg")} label="PAN" value={mask(d?.pan_number) || "-"} color="orange" />
        <HeaderDetailRow imgSrc={assetPath("/images/icons/panIcon.svg")} label="Age" value={calculateAge(disbursements?.date_of_birth)} color="purple" />
        <HeaderDetailRow imgSrc={assetPath("/images/icons/panIcon.svg")} label="Gender" value={disbursements?.gender || "-"} color="purple" />
      </div>

      {/* ── Divider 2 ── */}
      <div className="w-px self-stretch bg-gray-100 my-3 flex-shrink-0" />

      {/* ── BLOCK 3: CIBIL Score ── */}
      <div className="flex items-center justify-center flex-shrink-0 w-[260px] h-full py-4">
        <div className="w-full flex items-center justify-center scale-[0.85] origin-center">
          <CibilMeter
            score={disbursements?.bureau_score || disbursements?.ucic_score || 0}
            reportDate={disbursements?.created_at || "-"}
            hideTitle
            className="!mt-0 !bg-transparent !border-none !shadow-none !p-0 !mx-auto"
          />
        </div>
      </div>

    </div>
  );
}

function HeaderDetailRow({ icon: Icon, imgSrc, label, value, color }: { icon?: any; imgSrc?: string; label: string; value: string; color: string }) {
  const colorMap: Record<string, string> = {
    blue: "text-blue-500 bg-blue-50",
    red: "text-red-500 bg-red-50",
    orange: "text-orange-500 bg-orange-50",
    purple: "text-purple-500 bg-purple-50",
  };

  return (
    <div className="flex items-center gap-2.5">
      <div className={`p-1.5 flex items-center justify-center rounded-lg flex-shrink-0 ${imgSrc ? '' : colorMap[color] || 'bg-gray-50 text-gray-400'}`}>
        {imgSrc ? (
          <img src={imgSrc} alt={label} className="w-4 h-4 object-contain" />
        ) : (
          Icon && <Icon className="w-3.5 h-3.5" />
        )}
      </div>
      <div className="min-w-0 flex items-center gap-2">
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{label}:</p>
        <p className="text-[12px] font-bold text-gray-900 truncate">{value}</p>
      </div>
    </div>
  );
}