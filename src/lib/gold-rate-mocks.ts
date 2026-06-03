export type GoldRateSource = "IBJA" | "Manual";
export type GoldRateStatus = "Approved" | "Pending" | "Rejected";

export interface GoldRateSnapshot {
  gold_rate_24: number;
  gold_rate_22: number;
  avg_24k: number;
  avg_22k: number;
  entry_date: string;
  entry_time: string;
  source: GoldRateSource;
}

export interface GoldRateRow {
  id: string;
  date: string;
  time: string;
  rate24K: number;
  rate22K: number;
  source: GoldRateSource;
  status: GoldRateStatus;
  enteredBy: string;
  approvedBy?: string;
  rejectionReason?: string;
}

export const mockCurrentGoldRate: GoldRateSnapshot = {
  gold_rate_24: 10185.0,
  gold_rate_22: 9336.25,
  avg_24k: 10042.65,
  avg_22k: 9205.77,
  entry_date: "2026-06-03",
  entry_time: "10:30",
  source: "IBJA",
};

export const mockIbjaGoldRateHistory: GoldRateRow[] = [
  { id: "IBJA-20260603", date: "2026-06-03", time: "10:30", rate24K: 10185.0, rate22K: 9336.25, source: "IBJA", status: "Approved", enteredBy: "IBJA_SYNC", approvedBy: "SYSTEM" },
  { id: "IBJA-20260602", date: "2026-06-02", time: "10:31", rate24K: 10162.0, rate22K: 9315.17, source: "IBJA", status: "Approved", enteredBy: "IBJA_SYNC", approvedBy: "SYSTEM" },
  { id: "IBJA-20260601", date: "2026-06-01", time: "10:30", rate24K: 10098.0, rate22K: 9256.5, source: "IBJA", status: "Approved", enteredBy: "IBJA_SYNC", approvedBy: "SYSTEM" },
  { id: "IBJA-20260530", date: "2026-05-30", time: "10:32", rate24K: 10074.0, rate22K: 9234.5, source: "IBJA", status: "Approved", enteredBy: "IBJA_SYNC", approvedBy: "SYSTEM" },
  { id: "IBJA-20260529", date: "2026-05-29", time: "10:30", rate24K: 10041.0, rate22K: 9204.25, source: "IBJA", status: "Approved", enteredBy: "IBJA_SYNC", approvedBy: "SYSTEM" },
  { id: "IBJA-20260528", date: "2026-05-28", time: "10:29", rate24K: 9978.0, rate22K: 9146.5, source: "IBJA", status: "Approved", enteredBy: "IBJA_SYNC", approvedBy: "SYSTEM" },
  { id: "IBJA-20260527", date: "2026-05-27", time: "10:31", rate24K: 10012.0, rate22K: 9177.67, source: "IBJA", status: "Approved", enteredBy: "IBJA_SYNC", approvedBy: "SYSTEM" },
  { id: "IBJA-20260526", date: "2026-05-26", time: "10:30", rate24K: 9958.0, rate22K: 9128.17, source: "IBJA", status: "Approved", enteredBy: "IBJA_SYNC", approvedBy: "SYSTEM" },
  { id: "IBJA-20260523", date: "2026-05-23", time: "10:33", rate24K: 9916.0, rate22K: 9089.67, source: "IBJA", status: "Approved", enteredBy: "IBJA_SYNC", approvedBy: "SYSTEM" },
  { id: "IBJA-20260522", date: "2026-05-22", time: "10:30", rate24K: 9874.0, rate22K: 9051.17, source: "IBJA", status: "Approved", enteredBy: "IBJA_SYNC", approvedBy: "SYSTEM" },
  { id: "IBJA-20260521", date: "2026-05-21", time: "10:30", rate24K: 9931.0, rate22K: 9103.42, source: "IBJA", status: "Approved", enteredBy: "IBJA_SYNC", approvedBy: "SYSTEM" },
  { id: "IBJA-20260520", date: "2026-05-20", time: "10:32", rate24K: 9986.0, rate22K: 9153.83, source: "IBJA", status: "Approved", enteredBy: "IBJA_SYNC", approvedBy: "SYSTEM" },
  { id: "IBJA-20260519", date: "2026-05-19", time: "10:29", rate24K: 10024.0, rate22K: 9188.67, source: "IBJA", status: "Approved", enteredBy: "IBJA_SYNC", approvedBy: "SYSTEM" },
  { id: "IBJA-20260518", date: "2026-05-18", time: "10:31", rate24K: 10071.0, rate22K: 9231.75, source: "IBJA", status: "Approved", enteredBy: "IBJA_SYNC", approvedBy: "SYSTEM" },
  { id: "IBJA-20260516", date: "2026-05-16", time: "10:30", rate24K: 10108.0, rate22K: 9265.67, source: "IBJA", status: "Approved", enteredBy: "IBJA_SYNC", approvedBy: "SYSTEM" },
  { id: "IBJA-20260515", date: "2026-05-15", time: "10:30", rate24K: 10033.0, rate22K: 9197.0, source: "IBJA", status: "Approved", enteredBy: "IBJA_SYNC", approvedBy: "SYSTEM" },
];

export const mockManualGoldRateHistory: GoldRateRow[] = [
  { id: "MAN-20260603-01", date: "2026-06-03", time: "11:05", rate24K: 10193.0, rate22K: 9343.58, source: "Manual", status: "Pending", enteredBy: "BOM2194", approvedBy: "-" },
  { id: "MAN-20260602-01", date: "2026-06-02", time: "16:20", rate24K: 10158.0, rate22K: 9311.5, source: "Manual", status: "Approved", enteredBy: "BOM2238", approvedBy: "BOM1048" },
  { id: "MAN-20260531-01", date: "2026-05-31", time: "12:15", rate24K: 10088.0, rate22K: 9247.33, source: "Manual", status: "Approved", enteredBy: "BOM2442", approvedBy: "BOM1127" },
  { id: "MAN-20260529-01", date: "2026-05-29", time: "15:40", rate24K: 10091.0, rate22K: 9250.08, source: "Manual", status: "Rejected", enteredBy: "BOM2309", approvedBy: "BOM1048", rejectionReason: "Outside approved branch tolerance band" },
  { id: "MAN-20260527-01", date: "2026-05-27", time: "13:05", rate24K: 10008.0, rate22K: 9174.0, source: "Manual", status: "Approved", enteredBy: "BOM2511", approvedBy: "BOM1127" },
  { id: "MAN-20260524-01", date: "2026-05-24", time: "11:50", rate24K: 9911.0, rate22K: 9085.08, source: "Manual", status: "Approved", enteredBy: "BOM2194", approvedBy: "BOM1048" },
  { id: "MAN-20260521-01", date: "2026-05-21", time: "12:35", rate24K: 9940.0, rate22K: 9111.67, source: "Manual", status: "Approved", enteredBy: "BOM2238", approvedBy: "BOM1127" },
];
