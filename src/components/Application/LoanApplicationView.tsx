import { useState } from "react";
import {
    Table,
    TableHeader,
    TableBody,
    TableHead,
    TableRow,
    TableCell,
} from "@/components/ui/table";
import { useParams } from "react-router-dom";
import { useGetDisburseDataByIdQuery, useLazyGetLatestCbsLogQuery, useLazyGetRawCbsDataQuery } from "@/redux/features/disbursement/disbursementApi";
import DetailsViewSkeleton from "../DetailsViewSkeleton";
import CibilMeter from "../CibilMeter";
import { CriteriaMatch } from "../CriteriaMatch/CriteriaMatch";
import { Documents } from "../LoanAccount/Documents";
import { assetPath } from "@/lib/utils";
import { Download, MapPin, User, Mail, CheckSquare, IndianRupee } from "lucide-react";
import { useSelector } from "react-redux";
import { DUMMY_NBFC_PARTNERS } from "@/lib/dummyNbfcData";

const maskAadhaar = (aadhaar?: string) => {
  if (!aadhaar) return '';

  const clean = aadhaar.replace(/\D/g, ''); // remove spaces/dashes
  if (clean.length !== 12) return aadhaar; // fallback if invalid

  return `XXXX XXXX ${clean.slice(-4)}`;
};

const apiRows = [
    {
        label: "Create Personal CIF",
        journalKey: "cif_number",
        failedKey: "cif_failed",
    },
    {
        label: "Plant & Machine Amend",
        journalKey: "plantAndMachineAmendJournalNo",
        failedKey: "p&m_failed",
    },
    {
        label: "Loan Account Creation",
        journalKey: "loan_account_number",
        failedKey: "loan_account_failed",
    },
    {
        label: "Loan Account Additional Details",
        journalKey: "LoanAccAdditionalDetails_journal_no",
        failedKey: "loan_additional_failed",
    },
    {
        label: "Loan Approval",
        journalKey: "LoanApproval_journal_no",
        failedKey: "loan_approval_failed",
    },
    {
        label: "Loan Disbursement Creation",
        journalKey: "LoanDisbursmentCreation_journal_no",
        failedKey: "loan_disbursement_failed",
    },
    {
        label: "Repay Schedule EMI",
        journalKey: "repaySchedule_journal_no",
        failedKey: "repay_schedule_failed",
    },
    {
        label: "Create Collateral Account",
        journalKey: "collateralNo",
        failedKey: "collateral_failed",
    },
    {
        label: "Create Collateral Gold",
        journalKey: "collateralGold_journal_no",
        failedKey: "collateral_gold_failed",
    },
    {
        label: "Security Authorize",
        journalKey: "AuthorizeSecurity_journal_no",
        failedKey: "security_authorize_failed",
    },
    {
        label: "Loan Acceptance",
        journalKey: "LoanAcceptance_journal_no",
        failedKey: "loan_acceptance_failed",
    },
    {
        label: "Disbursement",
        journalKey: "disbursement_journal_no",
        failedKey: "disbursement_failed",
    },
];

const buildDummyApplicationDetail = (leadId?: string, selectedNbfcId?: number | string | null) => {
    const partner =
        DUMMY_NBFC_PARTNERS.find((nbfc) => String(nbfc.partner_id) === String(selectedNbfcId)) ??
        DUMMY_NBFC_PARTNERS[0];
    const numericSuffix = (leadId ?? "").replace(/\D/g, "").slice(-6) || "832106";

    return {
        id: Number(`9${numericSuffix}`),
        app_id: `APP${numericSuffix}`,
        lead_id: leadId || `LD${numericSuffix}`,
        partner_id: partner.partner_id,
        nbfc_name: partner.nbfc_name,
        customer_name: "Aarav Kulkarni",
        gender: "male",
        mobilenumber: "9876543210",
        email: "aarav.kulkarni@example.in",
        created_at: "2026-05-18T10:30:00.000Z",
        update_at: "2026-05-21T16:45:00.000Z",
        date_of_birth: "1991-09-14",
        pan_number: "ABCDE1234F",
        aadhar_no: "548923761245",
        kyc_number: "KYC-92837645",
        ckyc_number: "CKYC-192837465",
        address1: "402, Silver Heights, Baner Road",
        address2: "Near Orchid School",
        city_code: "Pune",
        district_name: "Pune",
        state_code: "Maharashtra",
        postal_code: "411045",
        pincode: "411045",
        sanction_limit: "750000",
        bank_sanction_amount: "525000",
        nbfc_sanction_amount: "225000",
        loan_tenure: "24",
        repayment_type: "Monthly EMI",
        gold_purity: "22",
        gold_value: "940000",
        ltv: 79,
        realizable_security_value: "900000",
        bureau_score: "742",
        ucic_score: "",
        bre_status: "approved",
        doc_status: "approved",
        cbs_status: "approved",
        bre_message: "Application passed configured BRE checks.",
        doc_message: "KYC and collateral documents verified.",
        cbs_message: "CBS journals generated successfully.",
        riskLevel: "Low",
        debtToIncomeRatio: 42,
        loanToValueRatio: 79,
        cif_number: "CIF87451290",
        plantAndMachineAmendJournalNo: "JRN-PMA-20260518-091",
        loan_account_number: "LN9081726354",
        LoanAccAdditionalDetails_journal_no: "JRN-LAD-20260518-127",
        LoanApproval_journal_no: "JRN-LAP-20260518-188",
        LoanDisbursmentCreation_journal_no: "JRN-LDC-20260519-042",
        repaySchedule_journal_no: "JRN-RPS-20260519-118",
        collateralNo: "COLL-GLD-782911",
        collateralGold_journal_no: "JRN-CGLD-20260519-132",
        AuthorizeSecurity_journal_no: "JRN-SEC-20260520-011",
        LoanAcceptance_journal_no: "JRN-LAC-20260520-078",
        disbursement_journal_no: "JRN-DISB-20260521-205",
        bre_audit: JSON.stringify([
            {
                category: "Credit",
                ruleName: "Minimum Bureau Score",
                expectedValue: ">= 700",
                actualValue: "742",
                result: "Pass",
            },
            {
                category: "Collateral",
                ruleName: "Gold LTV Threshold",
                expectedValue: "<= 80%",
                actualValue: "79%",
                result: "Pass",
            },
            {
                category: "KYC",
                ruleName: "PAN and Aadhaar Match",
                expectedValue: "Verified",
                actualValue: "Verified",
                result: "Pass",
            },
        ]),
        documents: [
            {
                id: "demo-pan",
                doc_type: "PAN Card",
                doc_format: "PDF",
                file_size: "210 KB",
                is_verified: "1",
                created_at: "2026-05-18T10:35:00.000Z",
                version: "v1",
            },
            {
                id: "demo-aadhaar",
                doc_type: "Aadhaar XML",
                doc_format: "XML",
                file_size: "74 KB",
                is_verified: "1",
                created_at: "2026-05-18T10:37:00.000Z",
                version: "v1",
            },
            {
                id: "demo-gold-valuation",
                doc_type: "Gold Valuation Report",
                doc_format: "PDF",
                file_size: "460 KB",
                is_verified: "1",
                created_at: "2026-05-18T11:10:00.000Z",
                version: "v2",
            },
        ],
    };
};


const getStatus = (journalValue: any, failedKey: any, cbsStatus: any = {}) => {
    if (journalValue) return "success";
    if (cbsStatus?.[failedKey]) return "failed";
    return "pending";
};

const getRowClassName = (status: string) => {
    if (status === 'success') return 'bg-green-50 hover:bg-green-100';
    if (status === 'failed') return 'bg-red-50 hover:bg-red-100';
    if (status === 'pending') return 'bg-amber-50 hover:bg-amber-100';
    return '';
};

const formatDbDate = (dateString: string) => {
    if (!dateString) return '';

    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const seconds = date.getSeconds().toString().padStart(2, '0');

    return `${day}-${month}-${year} ${hours}:${minutes}:${seconds}`;
};

type Tab =
    | "Personal Information"
    | "Loan Information"
    | "Documents"
    | "Application Status"
    | "CBS APIs"
    | "Audit / Logs";

/* ─── Personal Information tab helper components ─── */

const iconMap: Record<string, React.ReactNode> = {
  user: (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
  contact: (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.36 12 19.79 19.79 0 0 1 1.21 3.26 2 2 0 0 1 3.22 1h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L7.91 8.91a16 16 0 0 0 6.18 6.18l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  ),
  loan: (
    <IndianRupee className="w-4 h-4" />
  ),
  address: (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  ),
  kyc: (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <polyline points="9 12 11 14 15 10" />
    </svg>
  ),
  briefcase: (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </svg>
  ),
};

function PISection({ icon, title }: { icon: string; title: string }) {
  return (
    <div className="flex items-center gap-2 text-[#0089CF] border-b-2 border-[#0089CF]/10 pb-2">
      {iconMap[icon]}
      <h3 className="text-[13px] font-bold uppercase tracking-wider">{title}</h3>
    </div>
  );
}

function PIBoldRow({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="flex items-start gap-1">
      <span className="text-[13px] text-gray-500 whitespace-nowrap">{label}</span>
      <span className="text-[13px] font-bold text-gray-900">{value || "-"}</span>
    </div>
  );
}

function PIUnderlineField({ label, value, placeholder }: { label?: string; value?: string | null; placeholder?: string }) {
  const display = !value || value === "-" ? "" : value;
  return (
    <div>
      {label && <p className="text-[11px] text-gray-400 mb-1">{label}</p>}
      <div className="border-b border-gray-300 pb-1.5">
        <input
          type="text"
          readOnly
          value={display}
          placeholder={placeholder || "-"}
          className="w-full text-[13px] text-gray-900 font-medium placeholder:text-gray-400 focus:outline-none bg-transparent"
        />
      </div>
    </div>
  );
}

function PIUnderlineSelect({ value, placeholder }: { value?: string | null; placeholder: string }) {
  const display = !value || value === "-" ? "" : value;
  return (
    <div className="border-b border-gray-300 pb-1.5 flex items-center justify-between">
      <input 
        type="text" 
        readOnly
        value={display}
        placeholder={placeholder}
        className="w-full text-[13px] text-gray-900 font-medium placeholder:text-gray-400 focus:outline-none bg-transparent"
      />
      <svg className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="6 9 12 15 18 9" />
      </svg>
    </div>
  );
}

const LoanApplicationView: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const [getLatestCbsLog] = useLazyGetLatestCbsLogQuery();
    const [getRawCbsData] = useLazyGetRawCbsDataQuery();

    const { data: loanApplication, isLoading, error } =
        useGetDisburseDataByIdQuery(id!, {
            skip: !id,
        });
    const [activeTab, setActiveTab] = useState<Tab>("Personal Information");
    const user = useSelector((state: any) => state.auth.user);
    const selectedNbfcId = useSelector((state: any) => state.nbfc.selectedNbfc);
    const applicant = loanApplication?.data ?? buildDummyApplicationDetail(id, selectedNbfcId);
    const isUsingDummyApplication = Boolean(error || !loanApplication?.data);

    if (isLoading || !user) {
        return <DetailsViewSkeleton />;
    }

    const tabs: Tab[] = user.user_type === 'nbfc' 
        ? ["Personal Information", "Documents"]
        :  ["Personal Information", "Documents", "CBS APIs", "Audit / Logs"];

    const formatJson = (data: any) => {
        try {
            if (!data) return "No Data";

            let parsedData = data;
            
            // Sometimes backend data is doubly stringified, so loop to parse it
            while (typeof parsedData === "string") {
                 try {
                     parsedData = JSON.parse(parsedData);
                 } catch(e) {
                     break; // stop when it's no longer parsable as JSON
                 }
            }
            
            if (typeof parsedData === "object" && parsedData !== null) {
                // beautify with 4 spaces for better readability in txt docs
                return JSON.stringify(parsedData, null, 4); 
            }
            return data;

        } catch (e) {
            return data; // return raw if fails
        }
    };
    
const handleRowDownload = async (apiName: string) => {
  try {
    const response = await getLatestCbsLog({
      api_name: apiName,
      lead_id: id,
    }).unwrap();

    let requestData = response?.data?.request_json || "";
    let responseData = response?.data?.response_json || "";

    const formattedText = `
===============================================
    CBS API LOG
===============================================

API Name   : ${response?.data?.api_name || apiName}
Lead ID    : ${id}
Created At : ${response?.data?.created_at ? formatDbDate(response.data.created_at) : "N/A"}
URL        : ${response?.data?.url || "N/A"}

-------------------------------
REQUEST
-------------------------------

${formatJson(requestData)}

-------------------------------
RESPONSE
-------------------------------

${formatJson(responseData)}
`;

    const blob = new Blob([formattedText], {
      type: "text/plain;charset=utf-8",
    });

    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${apiName}_${id}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

  } catch (error) {

    // 🔥 If API throws 404 or 500, still download empty file

    const emptyFile = `
===============================================
    CBS API LOG
===============================================

API Name   : ${apiName}
Lead ID    : ${id}
Created At : N/A
URL        : N/A

No log data available.
`;

    const blob = new Blob([emptyFile], {
      type: "text/plain;charset=utf-8",
    });

    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${apiName}_${id}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};

const handleRawDownload = async () => {
  try {

    const response = await getRawCbsData({
      lead_id: id
    }).unwrap();

    let requestRaw = response?.data?.raw_data_request_jsons || response?.raw_data_request_jsons || "";
    let responseRaw = response?.data?.raw_data_response_jsons || response?.raw_data_response_jsons || "";

    const formattedText = `
===============================================
        RAW CBS DATA
===============================================

Lead ID    : ${id}
Created At : ${new Date() ? formatDbDate(new Date().toISOString()) : "N/A"}

-------------------------------
RAW REQUEST DATA
-------------------------------

${formatJson(requestRaw)}

-------------------------------
RAW RESPONSE DATA
-------------------------------

${formatJson(responseRaw)}
`;

    const blob = new Blob([formattedText], {
      type: "text/plain;charset=utf-8",
    });

    const url = window.URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = `Raw_CBS_Data_${id}.txt`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

  } catch (error) {

    const emptyFile = `
===============================================
        RAW CBS DATA
===============================================

Lead ID : ${id}

No raw CBS data available.
`;

    const blob = new Blob([emptyFile], {
      type: "text/plain;charset=utf-8",
    });

    const url = window.URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = `Raw_CBS_Data_${id}.txt`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};


    return (
        <div className="min-h-[calc(100vh-48px)] bg-#c3eeff-100 p-2">
            <div className="flex gap-2">

                {/* Sidebar */}
                <aside className="w-72 bg-white flex flex-col justify-between rounded-xl shadow-sm p-5 self-start sticky top-20 h-[calc(100vh-84px)] overflow-y-auto scroll-container">
                    <div className="my-4">
                        <div className="flex flex-col items-center">
                            <img
                                src={applicant?.gender?.toLowerCase() == 'male' ? assetPath("/images/male.svg") : assetPath("/images/female.svg")}
                                alt="profile"
                                className="w-20 h-20 rounded-full"
                            />
                            <span className="mt-3 text-xs bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full">
                                In Review
                            </span>
                            <h2 className="mt-1 font-semibold text-lg">
                                {applicant.customer_name}
                            </h2>
                        </div>

                        <div className="mt-6 space-y-3 text-sm">
                            <div className="flex justify-between">
                                <span className="text-gray-500">Mobile</span>
                                <span>{applicant.mobilenumber}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Lead ID</span>
                                <span className="font-medium">{id}</span>
                            </div>
                            <div className="flex justify-between gap-3">
                                <span className="text-gray-500">NBFC Partner</span>
                                <span className="font-medium text-right">{applicant?.nbfc_name ?? "-"}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Applied On</span>
                                <span className="font-medium">{ new Date(applicant.created_at).toLocaleDateString("en-GB") }</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">BRE status</span>
                                <span className={applicant?.bre_status == "approved" ? "text-green-500" : applicant?.bre_status == "rejected" ? "text-red-500" : "text-orange-500"}>{applicant?.bre_status?.toUpperCase()}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">DOC status</span>
                                <span className={applicant?.doc_status == "approved" ? "text-green-500" : applicant?.doc_status == "rejected" ? "text-red-500" : "text-orange-500"}>{applicant?.doc_status?.toUpperCase() ?? "-"}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">CBS status</span>
                                <span className={applicant?.cbs_status == "approved" ? "text-green-500" : applicant?.cbs_status == "rejected" ? "text-red-500" : "text-orange-500"}>{applicant?.cbs_status?.toUpperCase() ?? "-"}</span>
                            </div>
                        </div>
                    </div>
                    <CibilMeter 
                        score={applicant?.bureau_score || applicant?.ucic_score || "0"} 
                        reportDate={applicant.created_at} 
                        title={applicant?.bureau_score ? "Bureau Score" : applicant?.ucic_score ? "UCIC Score" : "CIBIL Score"}
                    />
                </aside>

                {/* Main Panel */}
                <main className="flex-1 bg-gray-50 rounded-xl p-6">

                    {/* Tabs — sticky so they stay visible while content scrolls */}
                    <div className="sticky top-16 z-30 space-y-0 bg-[#F0F9FF] flex gap-6 border-b">
                        {tabs.map(tab => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`pb-3 text-sm font-medium ${activeTab === tab
                                    ? "border-b-2 border-blue-600 text-blue-600"
                                    : "text-gray-500"
                                    }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                    {isUsingDummyApplication && (
                        <div className="mt-3 rounded-md border border-blue-100 bg-blue-50 px-3 py-2 text-xs text-blue-700">
                            Showing demo application data for {applicant?.nbfc_name ?? "selected NBFC"}.
                        </div>
                    )}

                    {/* Content */}
                    {activeTab === "Personal Information" && (
                        <div className="pt-4 space-y-2">
                            
                            {/* ====== TOP SECTION: COPIED FROM DETAILED LOAN INFO ====== */}
                            <div className="grid grid-cols-[1fr_1fr] gap-2">
                                {/* ── LEFT COLUMN ── */}
                                <div className="space-y-2">
                                    {/* Address Details */}
                                    <section className="bg-white rounded-xl border border-gray-100 p-6">
                                        <div className="flex items-center gap-2 text-[#0089CF] border-b-2 border-[#0089CF]/10 pb-2">
                                            <MapPin className="w-4 h-4" />
                                            <h3 className="text-[13px] font-bold uppercase tracking-wider">Address Details</h3>
                                        </div>
                                        <div className="space-y-5 mt-5">
                                            <PIUnderlineField value={applicant?.address1} placeholder="Address Line 1" />
                                            <PIUnderlineField value={applicant?.address2} placeholder="Address Line 2" />
                                            <div className="grid grid-cols-2 gap-6">
                                                <PIUnderlineSelect value={applicant?.city_code || ""} placeholder="City Name" />
                                                 <PIUnderlineField value={applicant?.postal_code || applicant?.pincode} placeholder="Postcode" />
                                            </div>
                                            <div className="grid grid-cols-2 gap-6">
                                                <PIUnderlineSelect value={applicant?.state_code || ""} placeholder="Select State" />
                                                <PIUnderlineSelect value={applicant?.district_name || ""} placeholder="Select District" />
                                            </div>
                                            <PIUnderlineSelect value="Permanent" placeholder="Address Type" />
                                            <div className="flex items-center gap-2.5 mt-2">
                                                <div className="w-5 h-5 rounded bg-[#0089CF] flex items-center justify-center text-white flex-shrink-0">
                                                    <CheckSquare className="w-3.5 h-3.5" />
                                                </div>
                                                <span className="text-[13px] text-gray-500">My current address is the same as my permanent address.</span>
                                            </div>
                                        </div>
                                    </section>

                                    {/* Occupation Details */}
                                    {/* <section className="bg-white rounded-xl border border-gray-100 p-6">
                                        <div className="flex items-center gap-2 text-[#0089CF] border-b-2 border-[#0089CF]/10 pb-2">
                                            <Briefcase className="w-4 h-4" />
                                            <h3 className="text-[13px] font-bold uppercase tracking-wider">Occupation Details</h3>
                                        </div>
                                        <div className="space-y-5 mt-5">
                                            <PIUnderlineField value="" placeholder="Address Line 1" />
                                            <PIUnderlineField value="" placeholder="Address Line 2" />
                                            <div className="grid grid-cols-2 gap-6">
                                                <PIUnderlineField value="" placeholder="City Name" />
                                                <PIUnderlineField value="" placeholder="Postcode" />
                                            </div>
                                            <div className="grid grid-cols-2 gap-6">
                                                <PIUnderlineSelect value="" placeholder="Select State" />
                                                <PIUnderlineSelect value="" placeholder="Select District" />
                                            </div>
                                        </div>
                                    </section> */}

                                    {/* Loan Details */}
                                    <section className="bg-white rounded-xl border border-gray-100 p-6">
                                        <PISection icon="loan" title="Loan Details" />
                                        <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-5">
                                            <PIUnderlineField label="Total Sanction Limit" value={applicant?.sanction_limit ? `\u20B9${applicant.sanction_limit}` : undefined} />
                                            <PIUnderlineField label="Bank Sanction Amount" value={applicant?.bank_sanction_amount ? `\u20B9${applicant.bank_sanction_amount}` : undefined} />
                                            <PIUnderlineField label="NBFC Sanction Amount" value={applicant?.nbfc_sanction_amount ? `\u20B9${applicant.nbfc_sanction_amount}` : undefined} />
                                            <PIUnderlineField label="Tenure" value={applicant?.loan_tenure ? `${applicant.loan_tenure} Months` : undefined} />
                                            <PIUnderlineField label="Repayment" value={applicant?.repayment_type} />
                                            <PIUnderlineField label="Gold Purity" value={applicant?.gold_purity ? `${applicant.gold_purity} KT` : undefined} />
                                            <PIUnderlineField label="Gold Value" value={applicant?.gold_value ? `\u20B9${applicant.gold_value}` : undefined} />
                                            <PIUnderlineField label="LTV" value={applicant?.ltv != null ? `${applicant.ltv}%` : undefined} />
                                            <PIUnderlineField label="Security Value" value={applicant?.realizable_security_value != null ? `\u20B9${applicant.realizable_security_value}` : "-"} />
                                        </div>
                                    </section>
                                </div>

                                <section className="bg-white rounded-xl border border-gray-100 p-6 self-start">
                                    <div className="flex items-center gap-2 text-[#0089CF] border-b-2 border-[#0089CF]/10 pb-2">
                                        <User className="w-4 h-4" />
                                        <h3 className="text-[13px] font-bold uppercase tracking-wider">Personal Details</h3>
                                    </div>
                                    <div className="mt-5 space-y-4">
                                        <PIBoldRow label="First Name:" value={applicant?.customer_name?.split(" ")[0]} />
                                        <PIBoldRow label="Last Name:" value={applicant?.customer_name?.split(" ").slice(1).join(" ")} />
                                        <PIBoldRow label="Gender:" value={applicant?.gender} />
                                        <PIBoldRow label="Date of Birth:" value={applicant?.date_of_birth ? new Date(applicant?.date_of_birth).toLocaleDateString("en-GB"): "-"} />

                                        <div className="pt-4 mt-2 border-t border-gray-100">
                                            <h4 className="text-sm font-bold text-gray-900 mb-3">Current Address</h4>
                                            <div className="space-y-2.5">
                                                <PIBoldRow label="City:" value={applicant?.city_code} />
                                                <PIBoldRow label="District:" value={applicant?.district_name || "-"} />
                                                <PIBoldRow label="Address 1:" value={applicant?.address1} />
                                                <PIBoldRow label="Address 2:" value={applicant?.address2} />
                                                 <PIBoldRow label="Pin Code:" value={applicant?.postal_code || applicant?.pincode || "-"} />
                                            </div>
                                        </div>

                                        <div className="pt-4 mt-2 border-t border-gray-100">
                                            <h4 className="text-sm font-bold text-gray-900 mb-3">Contact Info</h4>
                                            <div className="space-y-3">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-6 h-6">
                                                        <img src={assetPath("/images/icons/phoneNoIcon.svg")} alt="IN" className="w-full h-full" />
                                                    </div>
                                                    <span className="text-[13px] text-gray-800 font-medium">
                                                        +91 {applicant?.mobilenumber || "-"}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-5 rounded bg-[#EA4335] flex items-center justify-center flex-shrink-0">
                                                        <Mail className="w-3 h-3 text-white" />
                                                    </div>
                                                    <span className="text-[13px] text-gray-800 font-medium">
                                                        {applicant?.email || "-"}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="pt-4 mt-2 border-t border-gray-100">
                                            <h4 className="text-sm font-bold text-gray-900 mb-3">KYC Details</h4>
                                            <div className="space-y-4">
                                                <PIBoldRow label="PAN:" value={applicant?.pan_number} />
                                                <PIBoldRow label="Aadhaar:" value={maskAadhaar(applicant?.aadhar_no)} />
                                                <PIBoldRow label="KYC No:" value={applicant?.kyc_number} />
                                                <PIBoldRow label="CKYC No:" value={applicant?.ckyc_number} />
                                            </div>
                                        </div>
                                    </div>
                                </section>
                            </div>
                        </div>
                    )}


                    {activeTab === "Audit / Logs" && (
                        <div className="rounded-lg ">
                            <CriteriaMatch data={applicant} />
                        </div>
                    )}
                    {activeTab === "Documents" && <Documents data={applicant?.documents || []}/>}
                    {activeTab === "CBS APIs" && (
                        <>
                            <div className="border border-gray-200 p-2 bg-white">
                                <div className="flex items-center justify-between pt-2">
                                    
                                    <h3 className="font-semibold text-gray-900">
                                    CBS API Integration Status
                                    </h3>

                                    {/* 🔥 RAW DATA DOWNLOAD BUTTON */}
                                    <button
                                    onClick={() => handleRawDownload()}
                                    className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors">
                                    <Download className="w-4 h-4" />
                                    Raw Data Download
                                    </button>

                                </div>
                            </div>
                            <Table className="text-xs bg-white">
                                <TableHeader>
                                    <TableRow className="bg-muted/40">
                                        <TableHead className="w-[45%] text-left font-semibold">
                                            API Name
                                        </TableHead>
                                        <TableHead className="text-start font-semibold">
                                            Journal
                                        </TableHead>
                                        <TableHead className="text-center font-semibold">
                                            Status
                                        </TableHead>
                                        <TableHead className="text-center font-semibold">
                                            Download
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>

                                <TableBody>
                                    {apiRows.map(({ label, journalKey, failedKey }) => {
                                        const journal = applicant?.[journalKey];
                                        const status = getStatus(journal, failedKey, applicant?.cbs_status);

                                        return (
                                            <TableRow key={journalKey} className={`cursor-pointer ${getRowClassName(status)}`}>
                                                <TableCell className="p-2 align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] text-[15   px] font-medium space-x-2">
                                                    {label}
                                                </TableCell>

                                                <TableCell className="p-2 align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] text-[15px] font-medium space-x-2">
                                                    {journal || "—"}
                                                </TableCell>

                                                <TableCell className="py-2 text-center">
                                                    <span
                                                        className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium border
                                      ${status === "success"
                                                                ? "bg-green-100 text-green-800 border-green-200"
                                                                : status === "failed"
                                                                    ? "bg-red-100 text-red-800 border-red-200"
                                                                    : "bg-amber-100 text-amber-800 border-amber-200"
                                                            }
                                    `}
                                                    >
                                                        {status === "success"
                                                            ? "Success"
                                                            : status === "failed"
                                                                ? "Failed"
                                                                : "Pending"}
                                                    </span>
                                                </TableCell>
                                                {/* NEW DOWNLOAD COLUMN */}
                                                <TableCell className="py-2 text-center">
                                                    <button
                                                        onClick={() => handleRowDownload(label)}
                                                        className="text-white text-[10px] px-2 py-1 rounded bg-blue-500 hover:bg-blue-600"
                                                    >
                                                        Download
                                                    </button>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>

                            </Table>
                            </>
                    )}
                </main>
            </div>
        </div>
    );
};

export default LoanApplicationView;
