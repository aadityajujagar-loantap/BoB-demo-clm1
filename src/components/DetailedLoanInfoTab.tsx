import { assetPath } from '@/lib/utils';
import { User, Briefcase, Mail, MapPin, CheckSquare, Phone, Globe } from 'lucide-react';

export function DetailedLoanInfoTab({ loanData }: { loanData: any }) {
  const d = loanData?.data;
  const disbursements = d?.disbursements;

  const formatDate = (dateString?: string | null) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  return (
    <div className="space-y-6">
      {/* ====== TOP SECTION: 2-Column Grid ====== */}
      <div className="grid grid-cols-[1fr_1fr] gap-2">

        {/* ── LEFT COLUMN ── */}
        <div className="space-y-2">
          {/* Address Details */}
          <section className="bg-white roundedb-xl border border-gray-100 p-6">
            <SectionHeader icon={MapPin} title="Address Details" />
            <div className="space-y-5 mt-5">
              <UnderlineInput label="" value={disbursements?.address1} placeholder="A-109, Shivaji Nagar" />
              <UnderlineInput label="" value={disbursements?.address2} placeholder="Address Line 2" />
              <div className="grid grid-cols-2 gap-6">
                <UnderlineSelect value={disbursements?.city} placeholder="City Name" />
                <UnderlineInput label="" value={disbursements?.postal_code} placeholder="Postcode" />
              </div>
              <div className="grid grid-cols-2 gap-6">
                <UnderlineSelect value={disbursements?.state_code} placeholder="Select State" />
                <UnderlineSelect value={disbursements?.district} placeholder="Select District" />
              </div>
              <UnderlineSelect value="Permanent" placeholder="Address Type" />
              <div className="flex items-center gap-2.5 mt-2">
                <div className="w-5 h-5 rounded bg-[#0089CF] flex items-center justify-center text-white flex-shrink-0">
                  <CheckSquare className="w-3.5 h-3.5" />
                </div>
                <span className="text-[13px] text-gray-500">My current address is the same as my permanent address.</span>
              </div>
            </div>
          </section>

          {/* Occupation Details */}
          <section className="bg-white rounded-xl border border-gray-100 p-6">
            <SectionHeader icon={Briefcase} title="Occupation Details" />
            <div className="space-y-5 mt-5">
              <UnderlineInput label="" value="" placeholder="A-109, Shivaji Nagar" />
              <UnderlineInput label="" value="" placeholder="Address Line 2" />
              <div className="grid grid-cols-2 gap-6">
                <UnderlineInput label="" value="" placeholder="City Name" />
                <UnderlineInput label="" value="" placeholder="Postcode" />
              </div>
              <div className="grid grid-cols-2 gap-6">
                <UnderlineSelect value="" placeholder="Select State" />
                <UnderlineSelect value="" placeholder="Select District" />
              </div>
            </div>
          </section>
        </div>

        {/* ── RIGHT COLUMN: Personal Details ── */}
        <section className="bg-white rounded-b-xl border border-gray-100 p-6">
          <SectionHeader icon={User} title="Personal Details" />
          <div className="mt-5 space-y-4">
            <BoldRow label="First Name:" value={d?.customer_name?.split(" ")[0]} />
            <BoldRow label="Last Name:" value={d?.customer_name?.split(" ").slice(1).join(" ")} />
            <BoldRow label="Gender:" value={disbursements?.gender} />
            <BoldRow label="Date of Birth:" value={formatDate(disbursements?.date_of_birth)} />

            <div className="pt-4 mt-2 border-t border-gray-100">
              <h4 className="text-sm font-bold text-gray-900 mb-3">Current Address</h4>
              <div className="space-y-2.5">
                <BoldRow label="City:" value={disbursements?.city} />
                <BoldRow label="District:" value={disbursements?.district} />
                <BoldRow label="Address 1:" value={disbursements?.address1} />
                <BoldRow label="Address 2:" value={disbursements?.address2} />
                <BoldRow label="Pin Code:" value={disbursements?.postal_code} />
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
                    +91 {d?.mobile_number || "-"}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-5 rounded bg-[#EA4335] flex items-center justify-center flex-shrink-0">
                    <Mail className="w-3 h-3 text-white" />
                  </div>
                  <span className="text-[13px] text-gray-800 font-medium">
                    {d?.email || "-"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* ====== BOTTOM SECTION: Co-Applicant ====== */}
      {d?.co_applicant_first_name && (
        <section className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
          <SectionHeader icon={User} title="Co Applicant Details" />

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-6">
            <div className="space-y-4">
              <UnderlineInput label="First Name" value={d?.co_applicant_first_name} placeholder="First Name" />
            </div>
            <div className="space-y-4">
              <UnderlineInput label="Last Name" value={d?.co_applicant_last_name} placeholder="Last Name" />
            </div>
            <div className="space-y-4">
              <UnderlineInput label="Email Address" value={d?.co_applicant_email} placeholder="Email Address" />
            </div>
            <div className="space-y-4">
              <UnderlineInput label="Phone Number" value={d?.co_applicant_mobile} placeholder="Phone Number" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-6">
            <div className="space-y-4">
              <UnderlineInput label="Date of Birth" value={d?.co_applicant_dob} placeholder="Date of Birth" />
            </div>
            <div className="space-y-4">
              <UnderlineInput label="Relation" value={d?.co_applicant_relationship} placeholder="Relation with Applicant" />
            </div>
            <div className="space-y-4">
              <UnderlineInput label="Occupation" value={d?.co_applicant_occupation} placeholder="Occupation" />
            </div>
            <div className="space-y-4">
              <UnderlineInput label="Annual Income" value={d?.co_applicant_income} placeholder="Annual Income" />
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

/* ─── Section Header ─── */
function SectionHeader({ icon: Icon, title }: { icon: any, title: string }) {
  return (
    <div className="flex items-center gap-2 text-[#0089CF] border-b-2 border-[#0089CF]/10 pb-2">
      <Icon className="w-4 h-4" />
      <h3 className="text-[13px] font-bold uppercase tracking-wider">{title}</h3>
    </div>
  );
}

/* ─── Underline Input (matching the design image) ─── */
function UnderlineInput({ value, placeholder }: { label: string, value?: string, placeholder: string }) {
  const display = !value || value === "-" ? "" : value;
  return (
    <div className="border-b border-gray-300 pb-1.5">
      <input 
        type="text" 
        readOnly
        value={display}
        placeholder={placeholder}
        className="w-full text-[13px] text-gray-900 font-medium placeholder:text-gray-400 focus:outline-none bg-transparent"
      />
    </div>
  );
}

/* ─── Select-style underline input ─── */
function UnderlineSelect({ value, placeholder }: { value?: string, placeholder: string }) {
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

/* ─── Bold label-value row (right column) ─── */
function BoldRow({ label, value }: { label: string, value?: string }) {
  return (
    <div className="flex items-start gap-1">
      <span className="text-[13px] text-gray-500 whitespace-nowrap">{label}</span>
      <span className="text-[13px] font-bold text-gray-900">{value || "-"}</span>
    </div>
  );
}
