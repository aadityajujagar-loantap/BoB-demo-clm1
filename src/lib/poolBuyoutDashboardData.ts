import { DUMMY_NBFC_PARTNERS } from "@/lib/dummyNbfcData";

export type RiskTone = "low" | "medium" | "high";
export type RiskLabel = "Low" | "Medium" | "High";

type StateSeed = {
  region: string;
  code: string;
  district: string;
  share: number;
  risk: RiskLabel;
};

type PartnerProfile = {
  assetFocus: string;
  secondaryAsset: string;
  baseValueCr: number;
  growthPct: number;
  approvedCr: number;
  delinquencyPct: number;
  bureauScore: number;
  exposurePct: number;
  riskFlags: string[];
  assetMix: Array<{ label: string; value: number }>;
  states: StateSeed[];
};

export type PoolBuyoutDashboardData = {
  selectedPartnerName: string;
  selectedPartnerEmail: string;
  selectedPartnerLimit: string;
  currentValueLabel: string;
  topStateShareLabel: string;
  summaryCards: Array<{ label: string; value: string; delta: string; tone: string }>;
  nbfcPartners: Array<{ name: string; pool: string; asset: string; status: string; risk: RiskLabel }>;
  poolTrend: Array<{ month: string; value: number }>;
  assetClasses: Array<{ label: string; value: number; amount: string }>;
  pipelineStages: Array<{ stage: string; count: number }>;
  stateConcentration: Array<{ region: string; accounts: string; amount: string; share: string; risk: RiskLabel }>;
  districtConcentration: Array<{
    district: string;
    state: string;
    accounts: string;
    amount: string;
    share: string;
    risk: RiskLabel;
  }>;
  riskMetrics: Array<{ label: string; value: string; note: string; tone: string }>;
  riskFlags: string[];
  recentActivity: Array<{
    nbfc: string;
    pool: string;
    asset: string;
    amount: string;
    grade: string;
    status: string;
    updated: string;
  }>;
};

const DEFAULT_PROFILE: PartnerProfile = {
  assetFocus: "Gold Loan",
  secondaryAsset: "SME Secured",
  baseValueCr: 248.6,
  growthPct: 8.4,
  approvedCr: 76.2,
  delinquencyPct: 2.9,
  bureauScore: 731,
  exposurePct: 68,
  riskFlags: [
    "Fresh valuation certificates pending for two high-ticket gold loan pools.",
    "One district is approaching the approved single-region exposure cap.",
    "Updated bureau refresh required before final disbursement sign-off.",
  ],
  assetMix: [
    { label: "Gold Loan", value: 56 },
    { label: "SME Secured", value: 18 },
    { label: "Micro LAP", value: 14 },
    { label: "Vehicle Finance", value: 12 },
  ],
  states: [
    { region: "Kerala", code: "KL", district: "Kochi", share: 28.4, risk: "Low" },
    { region: "Tamil Nadu", code: "TN", district: "Coimbatore", share: 19.6, risk: "Low" },
    { region: "Karnataka", code: "KA", district: "Bengaluru Urban", share: 15.8, risk: "Medium" },
    { region: "Maharashtra", code: "MH", district: "Pune", share: 11.4, risk: "Medium" },
  ],
};

const PROFILE_BY_PARTNER_ID: Record<number, PartnerProfile> = {
  1001: DEFAULT_PROFILE,
  1002: {
    assetFocus: "Affordable Housing",
    secondaryAsset: "MSME LAP",
    baseValueCr: 214.8,
    growthPct: 11.2,
    approvedCr: 69.4,
    delinquencyPct: 3.2,
    bureauScore: 718,
    exposurePct: 74,
    riskFlags: [
      "Two LAP pools need updated property title search before credit approval.",
      "Western Maharashtra exposure is close to policy watch threshold.",
      "Builder category tagging is missing for one affordable housing pool.",
    ],
    assetMix: [
      { label: "Affordable Housing", value: 44 },
      { label: "MSME LAP", value: 26 },
      { label: "Micro LAP", value: 18 },
      { label: "SME Secured", value: 12 },
    ],
    states: [
      { region: "Maharashtra", code: "MH", district: "Mumbai Suburban", share: 24.6, risk: "Medium" },
      { region: "Gujarat", code: "GJ", district: "Surat", share: 18.2, risk: "Low" },
      { region: "Rajasthan", code: "RJ", district: "Jaipur", share: 15.4, risk: "Medium" },
      { region: "Madhya Pradesh", code: "MP", district: "Indore", share: 10.8, risk: "Low" },
    ],
  },
  1003: {
    assetFocus: "Consumer Durable",
    secondaryAsset: "Personal Loan",
    baseValueCr: 326.5,
    growthPct: 13.7,
    approvedCr: 112.8,
    delinquencyPct: 4.1,
    bureauScore: 742,
    exposurePct: 81,
    riskFlags: [
      "Consumer durable pool from Rajasthan has elevated early-bucket delinquency.",
      "Two high-volume dealer codes need exception approval from risk.",
      "Vintage seasoning is below target for one newly submitted personal loan pool.",
    ],
    assetMix: [
      { label: "Consumer Durable", value: 48 },
      { label: "Personal Loan", value: 22 },
      { label: "Two-Wheeler Finance", value: 17 },
      { label: "SME Secured", value: 13 },
    ],
    states: [
      { region: "Maharashtra", code: "MH", district: "Pune", share: 22.8, risk: "Medium" },
      { region: "Rajasthan", code: "RJ", district: "Jaipur", share: 17.6, risk: "High" },
      { region: "Karnataka", code: "KA", district: "Bengaluru Urban", share: 16.1, risk: "Low" },
      { region: "Gujarat", code: "GJ", district: "Ahmedabad", share: 12.3, risk: "Low" },
    ],
  },
  1004: {
    assetFocus: "MSME Working Capital",
    secondaryAsset: "Healthcare SME",
    baseValueCr: 186.9,
    growthPct: 9.8,
    approvedCr: 58.7,
    delinquencyPct: 2.6,
    bureauScore: 728,
    exposurePct: 63,
    riskFlags: [
      "GST cash-flow extract is pending for one healthcare SME pool.",
      "Three borrowers need updated Udyam validation before final review.",
      "Top district exposure is within limit but trending upward month over month.",
    ],
    assetMix: [
      { label: "MSME Working Capital", value: 42 },
      { label: "Healthcare SME", value: 24 },
      { label: "Education Services", value: 18 },
      { label: "Micro LAP", value: 16 },
    ],
    states: [
      { region: "Maharashtra", code: "MH", district: "Thane", share: 21.4, risk: "Low" },
      { region: "Karnataka", code: "KA", district: "Mysuru", share: 16.7, risk: "Low" },
      { region: "Telangana", code: "TS", district: "Hyderabad", share: 14.2, risk: "Medium" },
      { region: "Tamil Nadu", code: "TN", district: "Chennai", share: 12.1, risk: "Low" },
    ],
  },
  1005: {
    assetFocus: "Digital Personal Loan",
    secondaryAsset: "MSME Secured",
    baseValueCr: 173.2,
    growthPct: 7.6,
    approvedCr: 46.9,
    delinquencyPct: 5.4,
    bureauScore: 706,
    exposurePct: 77,
    riskFlags: [
      "Digital personal loan pool has elevated 30+ DPD in two cohorts.",
      "One bureau-score band exceeds approved exposure distribution.",
      "Income surrogate model output must be attached before approval.",
    ],
    assetMix: [
      { label: "Digital Personal Loan", value: 46 },
      { label: "MSME Secured", value: 22 },
      { label: "Micro LAP", value: 18 },
      { label: "Consumer Durable", value: 14 },
    ],
    states: [
      { region: "Delhi NCR", code: "DL", district: "South Delhi", share: 19.8, risk: "High" },
      { region: "Maharashtra", code: "MH", district: "Mumbai", share: 17.9, risk: "Medium" },
      { region: "Uttar Pradesh", code: "UP", district: "Noida", share: 14.8, risk: "Medium" },
      { region: "Karnataka", code: "KA", district: "Bengaluru Urban", share: 12.7, risk: "Low" },
    ],
  },
  1006: {
    assetFocus: "Gold Loan",
    secondaryAsset: "Home Loan",
    baseValueCr: 292.4,
    growthPct: 10.9,
    approvedCr: 91.5,
    delinquencyPct: 2.4,
    bureauScore: 735,
    exposurePct: 70,
    riskFlags: [
      "Collateral margin is below target for one South Gujarat gold pool.",
      "Home loan documents need updated legal opinion for six files.",
      "One branch cluster requires revised auction policy acknowledgement.",
    ],
    assetMix: [
      { label: "Gold Loan", value: 39 },
      { label: "Home Loan", value: 26 },
      { label: "SME Secured", value: 21 },
      { label: "Micro LAP", value: 14 },
    ],
    states: [
      { region: "Gujarat", code: "GJ", district: "Ahmedabad", share: 23.6, risk: "Medium" },
      { region: "Maharashtra", code: "MH", district: "Nagpur", share: 18.4, risk: "Low" },
      { region: "Rajasthan", code: "RJ", district: "Udaipur", share: 14.2, risk: "Medium" },
      { region: "Tamil Nadu", code: "TN", district: "Madurai", share: 10.8, risk: "Low" },
    ],
  },
  1007: {
    assetFocus: "SME Secured",
    secondaryAsset: "Supply Chain Finance",
    baseValueCr: 238.1,
    growthPct: 8.9,
    approvedCr: 83.4,
    delinquencyPct: 2.1,
    bureauScore: 748,
    exposurePct: 66,
    riskFlags: [
      "Anchor confirmation is pending for one supply-chain pool.",
      "Receivable ageing data needs reconciliation for two SME borrowers.",
      "Top-sector exposure is nearing the internal metals cap.",
    ],
    assetMix: [
      { label: "SME Secured", value: 41 },
      { label: "Supply Chain Finance", value: 25 },
      { label: "Equipment Finance", value: 20 },
      { label: "Micro LAP", value: 14 },
    ],
    states: [
      { region: "Maharashtra", code: "MH", district: "Pune", share: 20.4, risk: "Low" },
      { region: "Gujarat", code: "GJ", district: "Vadodara", share: 17.1, risk: "Low" },
      { region: "Tamil Nadu", code: "TN", district: "Chennai", share: 14.6, risk: "Medium" },
      { region: "Karnataka", code: "KA", district: "Bengaluru Urban", share: 11.9, risk: "Low" },
    ],
  },
  1008: {
    assetFocus: "Commercial Vehicle",
    secondaryAsset: "Tractor Finance",
    baseValueCr: 221.7,
    growthPct: 6.8,
    approvedCr: 61.2,
    delinquencyPct: 4.8,
    bureauScore: 712,
    exposurePct: 84,
    riskFlags: [
      "Commercial vehicle pool exceeds district concentration threshold in Jaipur.",
      "Two repossession ageing cases need updated recovery notes.",
      "Fuel-price sensitivity stress output is pending for one pool.",
    ],
    assetMix: [
      { label: "Commercial Vehicle", value: 43 },
      { label: "Tractor Finance", value: 24 },
      { label: "Used Vehicle", value: 21 },
      { label: "SME Secured", value: 12 },
    ],
    states: [
      { region: "Rajasthan", code: "RJ", district: "Jaipur", share: 26.2, risk: "High" },
      { region: "Tamil Nadu", code: "TN", district: "Chennai", share: 17.5, risk: "Medium" },
      { region: "Madhya Pradesh", code: "MP", district: "Bhopal", share: 14.3, risk: "Medium" },
      { region: "Maharashtra", code: "MH", district: "Nashik", share: 10.6, risk: "Low" },
    ],
  },
  1009: {
    assetFocus: "Tractor Finance",
    secondaryAsset: "Rural Vehicle",
    baseValueCr: 198.6,
    growthPct: 7.1,
    approvedCr: 54.8,
    delinquencyPct: 3.9,
    bureauScore: 719,
    exposurePct: 72,
    riskFlags: [
      "Rural vehicle pool needs monsoon sensitivity review for two districts.",
      "Dealer-level disbursement cap is close to utilization in Nashik.",
      "Agricultural income validation is pending for six borrowers.",
    ],
    assetMix: [
      { label: "Tractor Finance", value: 38 },
      { label: "Rural Vehicle", value: 29 },
      { label: "Farm Equipment", value: 20 },
      { label: "MSME Working Capital", value: 13 },
    ],
    states: [
      { region: "Maharashtra", code: "MH", district: "Nashik", share: 22.1, risk: "Medium" },
      { region: "Madhya Pradesh", code: "MP", district: "Indore", share: 18.4, risk: "Low" },
      { region: "Rajasthan", code: "RJ", district: "Kota", share: 15.7, risk: "Medium" },
      { region: "Gujarat", code: "GJ", district: "Rajkot", share: 11.2, risk: "Low" },
    ],
  },
  1010: {
    assetFocus: "Housing Finance",
    secondaryAsset: "Developer LAP",
    baseValueCr: 156.4,
    growthPct: 4.6,
    approvedCr: 37.5,
    delinquencyPct: 3.5,
    bureauScore: 724,
    exposurePct: 58,
    riskFlags: [
      "Inactive partner profile: new pool approvals are paused for governance review.",
      "Two developer LAP files require updated escrow account statements.",
      "Legal due diligence is pending for one high-value housing pool.",
    ],
    assetMix: [
      { label: "Housing Finance", value: 49 },
      { label: "Developer LAP", value: 23 },
      { label: "MSME LAP", value: 17 },
      { label: "Affordable Housing", value: 11 },
    ],
    states: [
      { region: "Maharashtra", code: "MH", district: "Mumbai", share: 19.7, risk: "Medium" },
      { region: "Delhi NCR", code: "DL", district: "Gurugram", share: 16.8, risk: "Medium" },
      { region: "Karnataka", code: "KA", district: "Bengaluru Urban", share: 13.2, risk: "Low" },
      { region: "Telangana", code: "TS", district: "Hyderabad", share: 10.6, risk: "Low" },
    ],
  },
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep"];
const STATUS_FLOW = ["Initial Screening", "Due Diligence", "Credit Review", "Approval"];
const GRADES = ["A", "A-", "B+", "B", "C"];
const RISK_BY_GRADE: Record<string, RiskLabel> = {
  A: "Low",
  "A-": "Low",
  "B+": "Medium",
  B: "Medium",
  C: "High",
};

function formatCr(value: number) {
  return `₹ ${value.toFixed(1)} Cr`;
}

function formatAccounts(value: number) {
  return new Intl.NumberFormat("en-IN").format(Math.max(1, Math.round(value)));
}

function getPartner(selectedNbfcId: number | null) {
  return (
    DUMMY_NBFC_PARTNERS.find((partner) => partner.partner_id === selectedNbfcId) ??
    DUMMY_NBFC_PARTNERS[0]
  );
}

function getPartnerIndex(partnerId: number) {
  return Math.max(0, DUMMY_NBFC_PARTNERS.findIndex((partner) => partner.partner_id === partnerId));
}

function rotatePartners(startIndex: number) {
  return [...DUMMY_NBFC_PARTNERS.slice(startIndex), ...DUMMY_NBFC_PARTNERS.slice(0, startIndex)];
}

export function getPoolBuyoutDashboardData(selectedNbfcId: number | null): PoolBuyoutDashboardData {
  const selectedPartner = getPartner(selectedNbfcId);
  const partnerIndex = getPartnerIndex(selectedPartner.partner_id);
  const profile = PROFILE_BY_PARTNER_ID[selectedPartner.partner_id] ?? DEFAULT_PROFILE;
  const base = profile.baseValueCr;
  const submittedPools = Math.round(base / 7.2);
  const underEvaluation = Math.round(submittedPools * 0.42);
  const approvedPools = Math.round(profile.approvedCr / 10.4);
  const dueDiligence = Math.max(2, Math.round(submittedPools * 0.2));
  const riskFlagged = Math.max(1, Math.round((profile.delinquencyPct / 2.2) + (profile.exposurePct > 78 ? 2 : 0)));
  const topState = profile.states[0];
  const trendStart = base * (0.56 + (partnerIndex % 3) * 0.025);
  const partners = rotatePartners(partnerIndex).slice(0, 4);
  const poolMultipliers = [0.18, 0.14, 0.11, 0.09];

  return {
    selectedPartnerName: selectedPartner.nbfc_name,
    selectedPartnerEmail: selectedPartner.contact_email,
    selectedPartnerLimit: selectedPartner.business_limit,
    currentValueLabel: formatCr(base),
    topStateShareLabel: `${topState.region} at ${topState.share.toFixed(1)}%`,
    summaryCards: [
      { label: "Total Pool Value", value: formatCr(base), delta: `+${profile.growthPct.toFixed(1)}%`, tone: "blue" },
      { label: "Active NBFC Partners", value: String(10 + (partnerIndex % 5)), delta: `${partners.length} priority partners`, tone: "green" },
      { label: "Pools Under Evaluation", value: String(underEvaluation), delta: `${Math.max(2, riskFlagged + 1)} high priority`, tone: "amber" },
      { label: "Approved Buyouts", value: String(approvedPools), delta: formatCr(profile.approvedCr), tone: "indigo" },
      { label: "Pending Due Diligence", value: String(dueDiligence), delta: `${Math.max(1, dueDiligence - approvedPools)} docs pending`, tone: "orange" },
      { label: "Risk-Flagged Pools", value: String(riskFlagged), delta: `${topState.region} watch`, tone: "red" },
    ],
    nbfcPartners: partners.map((partner, index) => {
      const grade = GRADES[(partnerIndex + index) % GRADES.length];
      return {
        name: partner.nbfc_name,
        pool: formatCr(base * poolMultipliers[index]),
        asset: index === 0 ? profile.assetFocus : profile.assetMix[index % profile.assetMix.length].label,
        status: STATUS_FLOW[(partnerIndex + index) % STATUS_FLOW.length],
        risk: RISK_BY_GRADE[grade],
      };
    }),
    poolTrend: MONTHS.map((month, index) => ({
      month,
      value: Number((trendStart + ((base - trendStart) / (MONTHS.length - 1)) * index + Math.sin(index + partnerIndex) * 3.2).toFixed(1)),
    })),
    assetClasses: profile.assetMix.map((asset) => ({
      label: asset.label,
      value: asset.value,
      amount: formatCr((base * asset.value) / 100),
    })),
    pipelineStages: [
      { stage: "Submitted", count: submittedPools },
      { stage: "Initial Screening", count: Math.round(submittedPools * 0.76) },
      { stage: "Due Diligence", count: dueDiligence },
      { stage: "Credit Review", count: underEvaluation },
      { stage: "Approval", count: approvedPools + 2 },
      { stage: "Disbursement", count: approvedPools },
    ],
    stateConcentration: profile.states.map((state) => {
      const amountCr = (base * state.share) / 100;
      return {
        region: state.region,
        accounts: formatAccounts(amountCr * 152),
        amount: formatCr(amountCr),
        share: `${state.share.toFixed(1)}%`,
        risk: state.risk,
      };
    }),
    districtConcentration: profile.states.map((state, index) => {
      const districtShare = state.share * (0.26 - index * 0.025);
      const amountCr = (base * districtShare) / 100;
      return {
        district: state.district,
        state: state.code,
        accounts: formatAccounts(amountCr * 165),
        amount: formatCr(amountCr),
        share: `${districtShare.toFixed(1)}%`,
        risk: state.risk,
      };
    }),
    riskMetrics: [
      { label: "Delinquency", value: `${profile.delinquencyPct.toFixed(1)}%`, note: "30+ DPD", tone: profile.delinquencyPct > 4.5 ? "orange" : "amber" },
      { label: "Avg Bureau Score", value: String(profile.bureauScore), note: "weighted pool", tone: profile.bureauScore >= 730 ? "green" : "amber" },
      { label: "Geo Concentration", value: `${topState.share.toFixed(1)}%`, note: "top state", tone: topState.risk === "High" ? "orange" : "blue" },
      { label: "Exposure Limits", value: `${profile.exposurePct}%`, note: "utilized", tone: profile.exposurePct > 80 ? "orange" : "blue" },
    ],
    riskFlags: profile.riskFlags,
    recentActivity: partners.map((partner, index) => {
      const grade = GRADES[(partnerIndex + index + 1) % GRADES.length];
      const amountCr = base * [0.064, 0.052, 0.041, 0.035][index];
      return {
        nbfc: partner.nbfc_name,
        pool: `POL${selectedPartner.partner_id}${String(37 + index + partnerIndex).padStart(3, "0")}`,
        asset: index === 0 ? profile.assetFocus : profile.assetMix[index % profile.assetMix.length].label,
        amount: formatCr(amountCr),
        grade,
        status: STATUS_FLOW[(partnerIndex + index + 1) % STATUS_FLOW.length],
        updated: `${String(3 - Math.min(index, 2)).padStart(2, "0")} Jun, ${10 + index}:${index % 2 === 0 ? "45" : "20"}`,
      };
    }),
  };
}
