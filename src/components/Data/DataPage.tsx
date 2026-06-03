import { useState, type ReactNode } from "react";
import {
  XAxis, YAxis, Tooltip, ResponsiveContainer, Area, AreaChart,
} from "recharts";
import {
  Copy, CheckCircle2, FileText, Clock, HelpCircle,
  X, Bell, AlertTriangle, RefreshCw,
} from "lucide-react";
import { assetPath } from "@/lib/utils";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useLazyGetDocumentQuery } from "@/redux/features/disbursement/disbursementApi";
import "./DataPage.css";

/* ─── Static Data ─────────────────────────────────────────────────────────── */
const CUSTOMER = {
  name: "Ramesh Sharma",
  appId: "L6591097PLC011300",
  loanId: "MFL0008123",
  email: "ramesh@gmail.com",
  phone: "8234834394",
  schemeName: "Digital KCC Tatkal Loan",
  interestRate: "17%",
  tenure: "24 Months",
  location: "Pune, Shivaji Nagar, MH",
  sanctionedAmount: "₹ 1,35,000",
};

const LOAN_OVERVIEW = [
  { label: "Sanctioned Amount", value: "₹ 12,750", color: "#D97706", bg: "#FFFBEB", border: "#FDE68A", iconBg: "#FEF3C7", icon: "💰" },
  { label: "Loan Amount",        value: "₹ 5,600",  color: "#2563EB", bg: "#EFF6FF", border: "#BFDBFE", iconBg: "#DBEAFE", icon: "💳" },
  { label: "Outstanding Amount", value: "₹ 3,460",  color: "#DB2777", bg: "#FDF2F8", border: "#FBCFE8", iconBg: "#FCE7F3", icon: "📊" },
  { label: "Total Saving",       value: "₹ 7,920",  color: "#059669", bg: "#ECFDF5", border: "#A7F3D0", iconBg: "#D1FAE5", icon: "💎" },
];

const CHART_DATA = [
  { m: "Jan", v: 600  }, { m: "Feb", v: 900  }, { m: "Mar", v: 700  },
  { m: "Apr", v: 1900 }, { m: "May", v: 1100 }, { m: "Jun", v: 800  },
  { m: "Jul", v: 1684 }, { m: "Aug", v: 1600 }, { m: "Sep", v: 1100 },
  { m: "Oct", v: 1400 }, { m: "Nov", v: 1000 }, { m: "Dec", v: 1300 },
];

const KCC_DETAILS = [
  { label: "KCC ACCOUNT NO", value: "0379101040777", copy: true  },
  { label: "IFSC CODE",       value: "ICICI000420",   copy: true  },
  { label: "BRANCH",          value: "-",             copy: false },
  { label: "HOLDER'S NAME",   value: "SHUBHRANSH BHASKAR", copy: true },
];

const RISK_HEALTH = [
  { label: "DPD",                  badge: "14",       bc: "#FF5B37", detail: "14 Days",    dc: "#FF5B37", bar: 50  },
  { label: "Asset Classification", badge: "Standard", bc: "#22C55E", detail: "Standard",   dc: "#94A3B8", bar: 100 },
  { label: "Next Due Date",        badge: "16 Days",  bc: "#2563EB", detail: "₹ 12,750",   dc: "#94A3B8", bar: 75  },
  { label: "Repayment Mode",       badge: "Auto-Pay", bc: "#2563EB", detail: "Auto-Debit", dc: "#94A3B8", bar: 100 },
];

const FARMER = {
  name: "Ramesh Sharma",
  type: "Small Farmer",
  rows: [
    { icon: "🌾", label: "Land Holding:", value: "2.3 Acres" },
    { icon: "📊", label: "Crop Type:",    value: "Sugarcane, Maize, Rice" },
    { icon: "📷", label: "Crop Type:",    value: "Crop Type" },
    { icon: "👤", label: "KYC Ststus:",   value: "Verified", check: true },
  ],
};

const ATTACHMENTS = [
  { documentId: "DOC-2024-001234-001", name: "Profile Photo",     date: "12 May 25", size: "5.7MB", color: "#7C3AED", bg: "#EDE9FE", ext: "JPG" },
  { documentId: "DOC-2024-001234-002", name: "Bank Statement",    date: "12 May 25", size: "5.7MB", color: "#DC2626", bg: "#FEE2E2", ext: "PDF" },
  { documentId: "DOC-2024-001234-003", name: "Bank Statement",    date: "12 May 25", size: "5.7MB", color: "#16A34A", bg: "#DCFCE7", ext: "XLS" },
  { documentId: "DOC-2024-001234-004", name: "PAN Card Photo",    date: "12 May 25", size: "5.7MB", color: "#DB2777", bg: "#FCE7F3", ext: "PNG" },
  { documentId: "DOC-2024-001234-005", name: "Assessment Report", date: "12 May 25", size: "5.7MB", color: "#DC2626", bg: "#FEE2E2", ext: "PDF" },
];

const ALERTS_DATA = [
  {
    id: 1, Icon: AlertTriangle, title: "Interest Overdue", time: "10 mins ago",
    msg: "Your KCC interest amount ₹ 12,750 is overdue. Pay now to keep your account active and penalty-free.",
    iconColor: "#EF4444", bg: "#FEF2F2", border: "#FECACA",
    action: "Pay Now", actionColor: "#EF4444",
  },
  {
    id: 2, Icon: RefreshCw, title: "KCC Renewal", time: "10 mins ago",
    msg: "Your KCC account is due in 15 Days for renewal. Renew now to avoid any disruption in services.",
    iconColor: "#16A34A", bg: "#F0FFF4", border: "#A7F3D0",
    action: "Initiate Renewal", actionColor: "#16A34A",
  },
];

const NAV_TABS = ["Dashboard", "Detailed Loan Info", "Repayments", "Collections", "Documents", "BRE Criteria"];
const RIGHT_TABS = [
  { id: "attachment", label: "Attachment",     Icon: FileText    },
  { id: "timeline",   label: "Timeline",        Icon: Clock       },
  { id: "criteria",   label: "Criteria Match",  Icon: HelpCircle  },
] as const;

const DETAIL_GROUPS = [
  {
    title: "Loan Summary",
    rows: [
      ["Loan Account Number", CUSTOMER.loanId],
      ["Application ID", CUSTOMER.appId],
      ["Scheme Name", CUSTOMER.schemeName],
      ["Loan Type", "Digital KCC"],
      ["Sanctioned Amount", CUSTOMER.sanctionedAmount],
      ["Interest Rate", CUSTOMER.interestRate],
      ["Tenure", CUSTOMER.tenure],
      ["Repayment Mode", "Auto-Debit"],
    ],
  },
  {
    title: "Borrower Profile",
    rows: [
      ["Customer Name", CUSTOMER.name],
      ["Mobile Number", CUSTOMER.phone],
      ["Email", CUSTOMER.email],
      ["Location", CUSTOMER.location],
      ["KYC Status", "Verified"],
      ["Land Holding", "2.3 Acres"],
      ["Crop Type", "Sugarcane, Maize, Rice"],
      ["Asset Classification", "Standard"],
    ],
  },
  {
    title: "Co-Lending Split",
    rows: [
      ["Bank Share", "80%"],
      ["NBFC Share", "20%"],
      ["Bank Principal", "₹ 1,08,000"],
      ["NBFC Principal", "₹ 27,000"],
      ["Processing Status", "Approved"],
      ["BRE Decision", "Approved"],
    ],
  },
];

const REPAYMENT_ROWS = [
  { no: 1, date: "15 Jul 2025", principal: 5625, interest: 1913, total: 7538, status: "Paid" },
  { no: 2, date: "15 Aug 2025", principal: 5625, interest: 1833, total: 7458, status: "Paid" },
  { no: 3, date: "15 Sep 2025", principal: 5625, interest: 1754, total: 7379, status: "Paid" },
  { no: 4, date: "15 Oct 2025", principal: 5625, interest: 1674, total: 7299, status: "Due" },
  { no: 5, date: "15 Nov 2025", principal: 5625, interest: 1594, total: 7219, status: "Upcoming" },
  { no: 6, date: "15 Dec 2025", principal: 5625, interest: 1515, total: 7140, status: "Upcoming" },
];

const COLLECTION_ROWS = [
  { entity: "Principal", total: 33750, bank: 27000, nbfc: 6750 },
  { entity: "Interest", total: 5500, bank: 4400, nbfc: 1100 },
  { entity: "Charges", total: 350, bank: 280, nbfc: 70 },
];

const COLLECTION_VIEW_OPTIONS = [
  { value: "all", label: "100%" },
  { value: "bank", label: "Bank" },
  { value: "nbfc", label: "NBFC" },
] as const;

type CollectionView = typeof COLLECTION_VIEW_OPTIONS[number]["value"];

const BRE_RULES = [
  { ruleName: "Minimum CIBIL score", expectedValue: ">= 700", actualValue: "742", result: "Pass" },
  { ruleName: "KYC verification", expectedValue: "Verified", actualValue: "Verified", result: "Pass" },
  { ruleName: "Loan amount within KCC limit", expectedValue: "<= ₹1,50,000", actualValue: "₹1,35,000", result: "Pass" },
  { ruleName: "DPD threshold", expectedValue: "<= 30 days", actualValue: "14 days", result: "Pass" },
  { ruleName: "Land holding validation", expectedValue: ">= 2 Acres", actualValue: "2.3 Acres", result: "Pass" },
  { ruleName: "Repayment mode mandate", expectedValue: "Active", actualValue: "Active", result: "Pass" },
  { ruleName: "Existing exposure cap", expectedValue: "<= ₹2,00,000", actualValue: "₹1,72,000", result: "Pass" },
  { ruleName: "Document completeness", expectedValue: "All mandatory", actualValue: "1 optional pending", result: "Fail" },
];

const formatINR = (value: number) => `₹ ${value.toLocaleString("en-IN")}`;

/* ─── Top Horizontal Bar ──────────────────────────────────────────────────── */
function TopBar() {
  return (
    <div className="">
      {/* Left side */}

    </div>
  );
}

/* ─── Customer Header ─────────────────────────────────────────────────────── */
function CustomerHeader() {
  const [copied, setCopied] = useState(false);
  const copy = (t: string) => { navigator.clipboard.writeText(t); setCopied(true); setTimeout(() => setCopied(false), 1500); };

  return (
    <div className="ch">
      {/* ── Large iFLOW watermark centred behind all content ── */}
      <img src={assetPath("/images/bomBgWatermark.png")} alt="" className="ch__wm" />

      {/* ══ TOP ROW ═══════════════════════════════════════════════════════════ */}
      <div className="ch__top p-0">
        {/* Left: avatar + name block */}
        <div className="ch__profile">
          <div className="ch__avatar">
            <img src={assetPath("/images/male.svg")} alt="Profile" />
          </div>
          <div className="ch__nameblock">
            <div className="ch__nameline">
              <span className="ch__name">{CUSTOMER.name}</span>
              <span className="ch__verified">Verified</span>
            </div>
            <div className="ch__appidline">
              <span className="ch__appid">App ID: {CUSTOMER.appId}</span>
              <button className="ch__copy" onClick={() => copy(CUSTOMER.appId)}>
                {copied ? <CheckCircle2 size={10}/> : <Copy size={10}/>}
              </button>
            </div>
          </div>
        </div>

        {/* Right: location + amount */}
        <div className="flex flex-col flex-start">
          <p className="ch__loc">{CUSTOMER.location}</p>
          <p className="ch__amt">{CUSTOMER.sanctionedAmount}</p>
        </div>
      </div>

      {/* ══ BOTTOM ROW ════════════════════════════════════════════════════════ */}
      <div className="ch__bottom">
        {/* Contact column */}
        <div className="ch__contact">
          <div className="ch__cline">
            <img src={assetPath("/images/icons/phoneNoIcon.svg")} alt="" className="ch__cicon"/>
            <span className="ch__cval">{CUSTOMER.phone}</span>
          </div>
          <div className="ch__cline">
            <img src={assetPath("/images/icons/emailIcon.svg")} alt="" className="ch__cicon"/>
            <span className="ch__cval">{CUSTOMER.email}</span>
          </div>
        </div>

        {/* Meta items rendered as direct children for perfect equidistance */}
        {[
          { lbl: "Loan ID",      val: CUSTOMER.loanId },
          { lbl: "Scheme Name",  val: CUSTOMER.schemeName },
          { lbl: "Interest Rate",val: CUSTOMER.interestRate },
          { lbl: "Tenure",       val: CUSTOMER.tenure },
        ].map((m) => (
          <div key={m.lbl} className="ch__metaitem">
            <div className="ch__metacell">
              <span className="ch__metalbl">{m.lbl}</span>
              <span className="ch__metaval">{m.val}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Loan Overview Cards ─────────────────────────────────────────────────── */
function LoanOverview() {
  return (
    <div className="lo">
      <div className="lo__hdr"><span className="lo__hdr-icon">👤</span><span className="lo__hdr-txt">Loan Overview</span></div>
      <div className="lo__grid">
        {LOAN_OVERVIEW.map(c => (
          <div key={c.label} className="lo__card">
            <img src={assetPath("/images/bomBgWatermark.png")} alt="" className="lo__card-wm" />
            <div className="lo__icon-wrap" style={{ background: c.iconBg }}>{c.icon}</div>
            <div className="lo__info">
              <p className="lo__lbl" style={{ color: c.color }}>{c.label}</p>
              <p className="lo__val">{c.value}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── iFLOW Card ──────────────────────────────────────────────────────────── */
function BankCard() {
  return (
    <div className="bk">
      {/* ═ LEFT: logo + amount + chart ═══════════════════════════════════════ */}
      <div className="bk__left">
        <div className="bk__logo-row">
          {/* <img src={assetPath("/images/bomBgWatermark.png")} alt="BOM" className="bk__logo"/> */}
        </div>
        <div className="bk__logo-sep"/>
        <div className="bk__amt"><span className="bk__amt-symbol">₹</span><span className="bk__amt-value">1,684</span></div>
        <div className="bk__chart">
          <ResponsiveContainer width="100%" height={118}>
            <AreaChart data={CHART_DATA} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="bkGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#0089CF" stopOpacity={0.35}/>
                  <stop offset="95%" stopColor="#0089CF" stopOpacity={0.03}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="m" tick={{ fontSize: 8, fill: "#94A3B8" }} axisLine={false} tickLine={false}/>
              <YAxis hide/>
              <Tooltip
                contentStyle={{ fontSize: 10, borderRadius: 6, border: "1px solid #E2E8F0", padding: "3px 7px" }}
                formatter={(v: any) => [`₹${v}`, ""]}
                labelStyle={{ display: "none" }}
              />
              <Area type="monotone" dataKey="v" stroke="#0089CF" strokeWidth={2.5} fill="url(#bkGrad)" dot={false}/>
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Vertical rule */}
      <div className="bk__rule"/>

      {/* ═ RIGHT: KCC table + watermark + download ═══════════════════════════ */}
      <div className="bk__right">
        {/* Watermark behind KCC table */}
        <img src={assetPath("/images/bomBgWatermark.png")} alt="" className="bk__wm-right"/>

        <table className="bk__tbl">
          <tbody>
            {KCC_DETAILS.map(r => (
              <tr key={r.label} className="bk__tr">
                <td className="bk__td-lbl">{r.label}</td>
                <td className="bk__td-val">
                  <span>{r.value}</span>
                  {r.copy && r.value !== "-" &&
                    <button className="bk__copybtn" onClick={() => navigator.clipboard.writeText(r.value)}>
                      <Copy size={10}/>
                    </button>
                  }
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <button className="bk__dl">
          <FileText size={13}/>
          DOWNLOAD STATEMENT
        </button>
      </div>
    </div>
  );
}

/* ─── Risk & Health Indicator ─────────────────────────────────────────────── */
function RiskHealth() {
  return (
    <div className="rh">
      <div className="rh__hdr"><span className="rh__ico">👤</span><span className="rh__ttl">Risk &amp; Health Indicator</span></div>
      {RISK_HEALTH.map(r => (
        <div key={r.label} className="rh__row">
          <span className="rh__lbl">{r.label}</span>
          <div className="rh__pill-track">
            <div className="rh__pill-fill" style={{ width: `${r.bar}%`, background: r.bc }}>
              <span className="rh__pill-txt">{r.badge}</span>
            </div>
          </div>
          <span className="rh__det">
            {r.detail === "Auto-Debit" ? (
              <span style={{ color: "#94A3B8" }}>
                <span style={{ color: "#FF5B37" }}>Auto</span>-Debit
              </span>
            ) : (
              <span style={{ color: r.dc }}>{r.detail}</span>
            )}
          </span>
        </div>
      ))}
    </div>
  );
}

/* ─── Farmer Profile Snapshot ─────────────────────────────────────────────── */
function FarmerProfile() {
  return (
    <div className="fp">
      <div className="fp__hdr"><span className="fp__ico">👤</span><span className="fp__ttl">Farmer Profile Snapshot</span></div>
      <div className="fp__top">
        <div className="fp__avatar"><img src={assetPath("/images/male.svg")} alt="Farmer"/></div>
        <div>
          <p className="fp__name">{FARMER.name}</p>
          <p className="fp__type"><CheckCircle2 size={11} color="#0089CF" style={{flexShrink:0}}/>&nbsp;{FARMER.type}</p>
        </div>
      </div>
      <table className="fp__tbl">
        <tbody>
          {FARMER.rows.map((r, i) => (
            <tr key={i} className="fp__tr">
              <td className="fp__td-ico">{r.icon}</td>
              <td className="fp__td-lbl">{r.label === "KYC Ststus:" ? "KYC Status:" : r.label}</td>
              <td className="fp__td-val">
                {r.check
                  ? <span className="fp__kyc"><CheckCircle2 size={11} color="#0089CF"/>&nbsp;{r.value}</span>
                  : r.value
                }
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ─── Attachment List ─────────────────────────────────────────────────────── */
function AttachList() {
  return (
    <div className="al">
      {ATTACHMENTS.map((a, i) => (
        <div key={i} className="al__row">
          <div className="al__left">
            <div className="al__badge" style={{ background: a.bg, color: a.color }}>{a.ext}</div>
            <div className="al__info">
              <p className="al__name">{a.name}</p>
              <p className="al__date">{a.date}</p>
            </div>
          </div>
          <div className="al__center">
            <button className="al__prev">• Preview</button>
            <span className="al__size">{a.size}</span>
          </div>
          <button className="al__x"><X size={10}/></button>
        </div>
      ))}
    </div>
  );
}

/* ─── Alerts ──────────────────────────────────────────────────────────────── */
function Alerts() {
  const [list, setList] = useState(ALERTS_DATA);
  const dismiss = (id: number) => setList(p => p.filter(a => a.id !== id));
  return (
    <div className="alrt">
      <div className="alrt__hdr"><Bell size={14} color="#F59E0B"/><span className="alrt__ttl">Alerts</span></div>
      {list.map(a => (
        <div key={a.id} className="alrt__card" style={{ background: a.bg, borderColor: a.border }}>
          <div className="alrt__inner">
            <a.Icon size={15} color={a.iconColor} style={{flexShrink:0, marginTop:1}}/>
            <div className="alrt__body">
              <div className="alrt__topline">
                <span className="alrt__name">{a.title}</span>
                <span className="alrt__time">{a.time}</span>
                <button className="alrt__x" onClick={() => dismiss(a.id)}><X size={10}/></button>
              </div>
              <p className="alrt__msg">{a.msg}</p>
              <div className="alrt__foot">
                <button className="alrt__dismiss" onClick={() => dismiss(a.id)}>Dismiss</button>
                <button className="alrt__action" style={{ color: a.actionColor }}>{a.action}</button>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ─── Right Panel ─────────────────────────────────────────────────────────── */
function RightPanel() {
  const [tab, setTab] = useState<"attachment"|"timeline"|"criteria">("attachment");
  return (
    <div className="rp">
      {/* Tab strip */}
      <div className="rp__tabs">
        {RIGHT_TABS.map(({ id, label, Icon }) => (
          <button key={id} onClick={() => setTab(id)} className={`rp__tab ${tab===id ? "rp__tab--on" : ""}`}>
            <Icon size={12}/>{label}
          </button>
        ))}
      </div>
      {/* Content box */}
      <div className="rp__box">
        {tab === "attachment" && <AttachList/>}
        {tab === "timeline" && (
          <div className="rp__tl">
            {[
              { l:"Application Submitted",     t:"2025-12-23  14:15:00", done:true  },
              { l:"KYC Verification Completed", t:"2025-12-23  14:20:00", done:true  },
              { l:"CIBIL Report Fetched",       t:"2025-12-23  14:25:00", done:true  },
              { l:"BRE Evaluation Completed",   t:"2025-12-23  14:32:45", done:true  },
              { l:"Pending Approval",           t:"Current Status",       done:false },
            ].map((e,i) => (
              <div key={i} className="rp__tl-item">
                <div className={`rp__tl-dot rp__tl-dot--${e.done?"done":"pend"}`}/>
                <div><p className="rp__tl-lbl">{e.l}</p><p className="rp__tl-t">{e.t}</p></div>
              </div>
            ))}
          </div>
        )}
        {tab === "criteria" && (
          <div className="rp__crit">
            <div className="rp__crit-row">
              {[{n:12,l:"Total",c:"#374151"},{n:9,l:"Passed",c:"#16A34A"},{n:3,l:"Failed",c:"#DC2626"}].map(x=>(
                <div key={x.l} className="rp__crit-cell">
                  <p className="rp__crit-n" style={{color:x.c}}>{x.n}</p>
                  <p className="rp__crit-l" style={{color:x.c}}>{x.l}</p>
                </div>
              ))}
            </div>
            <div className="rp__crit-dec">
              <span>Overall Decision</span>
              <span className="rp__crit-badge">Approved</span>
            </div>
          </div>
        )}
      </div>
      {/* Alerts below content box */}
      <Alerts/>
    </div>
  );
}

function TabSection({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <section className="dt__section">
      <div className="dt__section-head">
        <div>
          <h3>{title}</h3>
          {subtitle && <p>{subtitle}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

function DetailedLoanInfoPanel() {
  return (
    <div className="dt__stack">
      {DETAIL_GROUPS.map((group) => (
        <TabSection key={group.title} title={group.title}>
          <div className="dt__info-grid">
            {group.rows.map(([label, value]) => (
              <div key={label} className="dt__field">
                <span>{label}</span>
                <strong>{value}</strong>
              </div>
            ))}
          </div>
        </TabSection>
      ))}
    </div>
  );
}

function RepaymentsPanel() {
  const totalPrincipal = REPAYMENT_ROWS.reduce((sum, row) => sum + row.principal, 0);
  const totalInterest = REPAYMENT_ROWS.reduce((sum, row) => sum + row.interest, 0);
  const totalAmount = REPAYMENT_ROWS.reduce((sum, row) => sum + row.total, 0);

  return (
    <TabSection title="Repayment Schedule" subtitle="Total RPS view for the selected loan application">
      <div className="dt__table-wrap">
        <table className="dt__table">
          <thead>
            <tr>
              <th>Installment No.</th>
              <th>Installment Date</th>
              <th>Principal Amount</th>
              <th>Interest Amount</th>
              <th>Total Amount</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {REPAYMENT_ROWS.map((row) => (
              <tr key={row.no}>
                <td>{row.no}</td>
                <td>{row.date}</td>
                <td>{formatINR(row.principal)}</td>
                <td>{formatINR(row.interest)}</td>
                <td>{formatINR(row.total)}</td>
                <td><span className={`dt__status dt__status--${row.status.toLowerCase()}`}>{row.status}</span></td>
              </tr>
            ))}
            <tr className="dt__total-row">
              <td colSpan={2}>Total</td>
              <td>{formatINR(totalPrincipal)}</td>
              <td>{formatINR(totalInterest)}</td>
              <td>{formatINR(totalAmount)}</td>
              <td>-</td>
            </tr>
          </tbody>
        </table>
      </div>
    </TabSection>
  );
}

function CollectionsPanel() {
  const [collectionView, setCollectionView] = useState<CollectionView>("all");
  const sum = COLLECTION_ROWS.reduce(
    (acc, row) => ({
      entity: "Sum",
      total: acc.total + row.total,
      bank: acc.bank + row.bank,
      nbfc: acc.nbfc + row.nbfc,
    }),
    { entity: "Sum", total: 0, bank: 0, nbfc: 0 }
  );
  const rows = [...COLLECTION_ROWS].sort((a, b) => {
    if (collectionView === "bank") return b.bank - a.bank;
    if (collectionView === "nbfc") return b.nbfc - a.nbfc;
    return b.total - a.total;
  });

  return (
    <TabSection title="Collection Information" subtitle="Principal, interest, and charges split by bank and NBFC">
      <div className="dt__filter-bar">
        <label htmlFor="collection-view">Sort/View by</label>
        <select
          id="collection-view"
          value={collectionView}
          onChange={(event) => setCollectionView(event.target.value as CollectionView)}
          className="dt__select"
        >
          {COLLECTION_VIEW_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
      <div className="dt__table-wrap">
        <table className="dt__table">
          <thead>
            <tr>
              <th>Entity</th>
              {collectionView === "all" && <th>Total 100%</th>}
              {collectionView !== "nbfc" && <th>Bank</th>}
              {collectionView !== "bank" && <th>NBFC</th>}
              {collectionView !== "all" && <th>Share of Total</th>}
            </tr>
          </thead>
          <tbody>
            {[...rows, sum].map((row) => (
              <tr key={row.entity} className={row.entity === "Sum" ? "dt__total-row" : ""}>
                <td>{row.entity}</td>
                {collectionView === "all" && <td>{formatINR(row.total)}</td>}
                {collectionView !== "nbfc" && <td>{formatINR(row.bank)}</td>}
                {collectionView !== "bank" && <td>{formatINR(row.nbfc)}</td>}
                {collectionView === "bank" && <td>{((row.bank / row.total) * 100).toFixed(1)}%</td>}
                {collectionView === "nbfc" && <td>{((row.nbfc / row.total) * 100).toFixed(1)}%</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </TabSection>
  );
}

function DocumentsPanel() {
  const [getDocument] = useLazyGetDocumentQuery();
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [viewer, setViewer] = useState<{
    isOpen: boolean;
    url: string | null;
    type: string;
    name: string;
  }>({
    isOpen: false,
    url: null,
    type: "",
    name: "",
  });

  const closeViewer = () => {
    setViewer((current) => {
      if (current.url) URL.revokeObjectURL(current.url);
      return { isOpen: false, url: null, type: "", name: "" };
    });
  };

  const openGeneratedPreview = (doc: typeof ATTACHMENTS[number]) => {
    const html = `
      <html>
        <body style="font-family: Arial, sans-serif; margin: 0; background: #f8fafc;">
          <main style="max-width: 760px; margin: 24px auto; background: white; border: 1px solid #dbeafe; border-radius: 12px; padding: 28px;">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; border-bottom:1px solid #e5eff7; padding-bottom:16px;">
              <div>
                <h1 style="margin:0; color:#0A4DA2; font-size:22px;">${doc.name}</h1>
                <p style="margin:6px 0 0; color:#64748b; font-size:13px;">Database Document ID: ${doc.documentId}</p>
              </div>
              <strong style="background:${doc.bg}; color:${doc.color}; border-radius:8px; padding:8px 12px;">${doc.ext}</strong>
            </div>
            <section style="margin-top:22px; display:grid; grid-template-columns: 160px 1fr; gap:12px; font-size:14px;">
              <span style="color:#64748b;">Borrower</span><strong>${CUSTOMER.name}</strong>
              <span style="color:#64748b;">Application ID</span><strong>${CUSTOMER.appId}</strong>
              <span style="color:#64748b;">Loan Account</span><strong>${CUSTOMER.loanId}</strong>
              <span style="color:#64748b;">Uploaded On</span><strong>${doc.date}</strong>
              <span style="color:#64748b;">File Size</span><strong>${doc.size}</strong>
              <span style="color:#64748b;">Status</span><strong style="color:#16a34a;">Verified</strong>
            </section>
            <section style="margin-top:24px; padding:18px; background:#eff6ff; border-radius:10px; color:#1e3a8a; line-height:1.55;">
              This is a preview shell for a document fetched through the document download API. If the database file is a PDF or image, it renders directly here. For non-previewable files or unavailable demo records, this generated preview keeps the document flow visible.
            </section>
          </main>
        </body>
      </html>
    `;
    const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
    setViewer({ isOpen: true, url, type: "text/html", name: doc.name });
  };

  const handlePreview = async (doc: typeof ATTACHMENTS[number]) => {
    if (loadingId === doc.documentId) return;

    setLoadingId(doc.documentId);
    try {
      const file = await getDocument(doc.documentId).unwrap();
      const ext = (file.filename?.split(".").pop() || doc.ext).toLowerCase();
      const extMimeMap: Record<string, string> = {
        pdf: "application/pdf",
        jpg: "image/jpeg",
        jpeg: "image/jpeg",
        png: "image/png",
      };
      const effectiveType =
        file.contentType && !file.contentType.startsWith("application/octet-stream")
          ? file.contentType
          : extMimeMap[ext] || file.contentType || "";

      if (effectiveType.startsWith("application/pdf") || effectiveType.startsWith("image/")) {
        const url = URL.createObjectURL(new Blob([file.blob], { type: effectiveType }));
        setViewer({
          isOpen: true,
          url,
          type: effectiveType,
          name: file.filename || doc.name,
        });
      } else {
        openGeneratedPreview(doc);
      }
    } catch {
      openGeneratedPreview(doc);
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <TabSection title="Documents" subtitle="Application documents available for preview and download">
      <div className="dt__docs">
        {ATTACHMENTS.map((doc) => (
          <div key={doc.documentId} className="dt__doc-card">
            <div className="al__badge" style={{ background: doc.bg, color: doc.color }}>{doc.ext}</div>
            <div className="dt__doc-meta">
              <strong>{doc.name}</strong>
              <span>{doc.documentId} • {doc.date} • {doc.size}</span>
            </div>
            <button onClick={() => handlePreview(doc)}>
              {loadingId === doc.documentId ? "Loading..." : "Preview"}
            </button>
          </div>
        ))}
      </div>

      <Dialog
        open={viewer.isOpen}
        onOpenChange={(open) => {
          if (!open) closeViewer();
        }}
      >
        <DialogContent className="max-w-[90vw] w-full h-[88vh] flex flex-col p-0 overflow-hidden">
          <DialogHeader className="p-4 border-b">
            <DialogTitle className="text-base font-medium truncate pr-8">
              {viewer.name || "Document Preview"}
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 bg-slate-100 overflow-auto p-4">
            {viewer.url && viewer.type.startsWith("image/") && (
              <img src={viewer.url} alt={viewer.name} className="mx-auto max-w-full rounded-md bg-white shadow-lg" />
            )}
            {viewer.url && !viewer.type.startsWith("image/") && (
              <iframe
                src={viewer.type === "application/pdf" ? `${viewer.url}#toolbar=0&navpanes=0&scrollbar=0` : viewer.url}
                title="Document Preview"
                className="h-full min-h-[70vh] w-full rounded-md bg-white shadow-lg"
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </TabSection>
  );
}

function ActivityPanel() {
  const passed = BRE_RULES.filter((rule) => rule.result === "Pass").length;
  const failed = BRE_RULES.filter((rule) => rule.result === "Fail").length;

  return (
    <TabSection title="Criteria Match" subtitle="Business Rule Engine evaluation for this loan application">
      <div className="dt__criteria-summary">
        <div>
          <span>Total</span>
          <strong>{BRE_RULES.length}</strong>
        </div>
        <div>
          <span>Passed</span>
          <strong className="dt__pass">{passed}</strong>
        </div>
        <div>
          <span>Failed</span>
          <strong className="dt__fail">{failed}</strong>
        </div>
        <div>
          <span>Overall Decision</span>
          <strong className="dt__decision">Approved</strong>
        </div>
      </div>

      <div className="dt__rules">
        {BRE_RULES.map((rule, index) => {
          const isPassed = rule.result === "Pass";
          return (
            <div key={rule.ruleName} className={`dt__rule ${isPassed ? "dt__rule--pass" : "dt__rule--fail"}`}>
              <div className="dt__rule-top">
                <span>{rule.ruleName || `Rule ${index + 1}`}</span>
                <strong>{isPassed ? "Passed" : "Failed"}</strong>
              </div>
              <p>Expected {rule.expectedValue}; actual {rule.actualValue}</p>
            </div>
          );
        })}
      </div>
    </TabSection>
  );
}

/* ─── Page Root ───────────────────────────────────────────────────────────── */
export default function DataPage() {
  const [tab, setTab] = useState("Dashboard");
  return (
    <div className="pg">
      <TopBar />
      <CustomerHeader/>
      {/* Nav tabs */}
      <div className="pg__nav">
        {NAV_TABS.map(t => (
          <button key={t} onClick={() => setTab(t)} className={`pg__navbtn ${tab===t?"pg__navbtn--on":""}`}>
            {t}{tab===t && <span className="pg__indicator"/>}
          </button>
        ))}
      </div>

      {tab === "Dashboard" && (
        <div className="pg__grid">
          <div className="pg__left">
            <LoanOverview/>
            <BankCard/>
            <div className="pg__brow">
              <RiskHealth/>
              <FarmerProfile/>
            </div>
          </div>
          <RightPanel/>
        </div>
      )}

      {tab === "Detailed Loan Info" && <DetailedLoanInfoPanel />}
      {tab === "Repayments" && <RepaymentsPanel />}
      {tab === "Collections" && <CollectionsPanel />}
      {tab === "Documents" && <DocumentsPanel />}
      {tab === "BRE Criteria" && <ActivityPanel />}
    </div>
  );
}
