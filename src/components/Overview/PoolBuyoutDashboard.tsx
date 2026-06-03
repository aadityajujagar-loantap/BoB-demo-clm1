import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Filter,
  MapPin,
  SlidersHorizontal,
  TrendingUp,
  WalletCards,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { useSelector } from "react-redux";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { getSelectedNbfcId } from "@/redux/features/nbfc/nbfcSlice";
import {
  getPoolBuyoutDashboardData,
  type RiskLabel,
  type RiskTone,
} from "@/lib/poolBuyoutDashboardData";

const SUMMARY_ICONS_BY_LABEL: Record<string, LucideIcon> = {
  "Total Pool Value": WalletCards,
  "Active NBFC Partners": Building2,
  "Pools Under Evaluation": Filter,
  "Approved Buyouts": CheckCircle2,
  "Pending Due Diligence": SlidersHorizontal,
  "Risk-Flagged Pools": AlertTriangle,
};

function riskClass(risk: RiskTone) {
  if (risk === "low") return "border-emerald-200 bg-emerald-50 text-emerald-700";
  if (risk === "medium") return "border-amber-200 bg-amber-50 text-amber-700";
  return "border-red-200 bg-red-50 text-red-700";
}

function riskFromLabel(label: RiskLabel | string): RiskTone {
  if (label.toLowerCase() === "low") return "low";
  if (label.toLowerCase() === "high") return "high";
  return "medium";
}

function summaryToneClass(tone: string) {
  if (tone === "green") return "bg-emerald-50 text-emerald-700";
  if (tone === "amber") return "bg-amber-50 text-amber-700";
  if (tone === "indigo") return "bg-indigo-50 text-indigo-700";
  if (tone === "orange") return "bg-orange-50 text-orange-700";
  if (tone === "red") return "bg-red-50 text-red-700";
  return "bg-blue-50 text-[#0A4DA2]";
}

function metricToneClass(tone: string) {
  if (tone === "green") return "border-emerald-100 bg-emerald-50";
  if (tone === "amber") return "border-amber-100 bg-amber-50";
  if (tone === "orange") return "border-orange-100 bg-orange-50";
  return "border-blue-100 bg-blue-50";
}

function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-lg border border-slate-200 bg-white shadow-sm ${className}`}>
      {children}
    </section>
  );
}

export default function PoolBuyoutDashboard() {
  const selectedNbfcId = useSelector(getSelectedNbfcId);
  const dashboard = getPoolBuyoutDashboardData(selectedNbfcId);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-4 text-slate-900">
      <div className="mx-auto max-w-[1600px] space-y-4">
        <Panel className="px-4 py-3">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h1 className="text-lg font-semibold text-slate-950">Pool Buyout Dashboard</h1>
              <p className="text-xs text-slate-500">
                Static portfolio view for {dashboard.selectedPartnerName}
              </p>
            </div>
            <div className="grid gap-2 text-xs text-slate-600 sm:grid-cols-3 lg:min-w-[680px]">
              <span className="rounded-md bg-slate-50 px-3 py-2">
                Partner: <strong className="text-slate-900">{dashboard.selectedPartnerName}</strong>
              </span>
              <span className="rounded-md bg-slate-50 px-3 py-2">
                Limit: <strong className="text-slate-900">{dashboard.selectedPartnerLimit}</strong>
              </span>
              <span className="rounded-md bg-slate-50 px-3 py-2">
                Contact: <strong className="text-slate-900">{dashboard.selectedPartnerEmail}</strong>
              </span>
            </div>
          </div>
        </Panel>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
          {dashboard.summaryCards.map(({ label, value, delta, tone }) => {
            const Icon = SUMMARY_ICONS_BY_LABEL[label] ?? WalletCards;

            return (
              <Panel key={label} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-slate-500">{label}</p>
                    <p className="mt-2 text-2xl font-semibold text-slate-950">{value}</p>
                    <p className="mt-1 text-xs text-slate-500">{delta}</p>
                  </div>
                  <div className={`rounded-md p-2 ${summaryToneClass(tone)}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
              </Panel>
            );
          })}
        </div>

        <div className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
          <Panel className="p-4">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-950">Portfolio Overview</h2>
                <p className="text-xs text-slate-500">Pool value trend across active partner submissions</p>
              </div>
              <div className="flex items-center gap-2 text-xs text-emerald-700">
                <TrendingUp className="h-4 w-4" />
                {dashboard.currentValueLabel} current value
              </div>
            </div>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dashboard.poolTrend} margin={{ top: 8, right: 18, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="poolValue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0A4DA2" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#0A4DA2" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#64748b" }} />
                  <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#64748b" }} tickFormatter={(value) => `${value} Cr`} />
                  <Tooltip formatter={(value) => [`₹ ${value} Cr`, "Pool Value"]} />
                  <Area type="monotone" dataKey="value" stroke="#0A4DA2" fill="url(#poolValue)" strokeWidth={2.5} />
                  <Line type="monotone" dataKey="value" stroke="#14b8a6" strokeWidth={1.5} dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Panel>

          <Panel className="p-4">
            <div className="mb-4">
              <h2 className="text-base font-semibold text-slate-950">Asset Class Distribution</h2>
              <p className="text-xs text-slate-500">Share of total submitted pool value</p>
            </div>
            <div className="space-y-4">
              {dashboard.assetClasses.map((asset) => (
                <div key={asset.label}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-700">{asset.label}</span>
                    <span className="text-xs text-slate-500">{asset.amount}</span>
                  </div>
                  <div className="h-3 rounded-full bg-slate-100">
                    <div className="h-3 rounded-full bg-[#0A4DA2]" style={{ width: `${asset.value}%` }} />
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{asset.value}% of total pool</p>
                </div>
              ))}
            </div>
          </Panel>
        </div>

        <div className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
          <Panel className="p-4">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-950">NBFC Partner Pools</h2>
                <p className="text-xs text-slate-500">Latest submitted pools by partner</p>
              </div>
              <Building2 className="h-5 w-5 text-slate-400" />
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {dashboard.nbfcPartners.map((partner) => (
                <article key={partner.name} className="rounded-lg border border-slate-200 p-3">
                  <div className="mb-3 flex items-start justify-between">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-950">{partner.name}</h3>
                      <p className="text-xs text-slate-500">{partner.asset}</p>
                    </div>
                    <span className={`rounded-md border px-2 py-1 text-xs font-semibold ${riskClass(riskFromLabel(partner.risk))}`}>
                      {partner.risk}
                    </span>
                  </div>
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-xs text-slate-500">Submitted pool size</p>
                      <p className="text-lg font-semibold text-slate-950">{partner.pool}</p>
                    </div>
                    <p className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">{partner.status}</p>
                  </div>
                </article>
              ))}
            </div>
          </Panel>

          <Panel className="p-4">
            <div className="mb-5">
              <h2 className="text-base font-semibold text-slate-950">Pool Status Pipeline</h2>
              <p className="text-xs text-slate-500">Stage-wise movement from submission to disbursement</p>
            </div>
            <div className="grid gap-3 md:grid-cols-6">
              {dashboard.pipelineStages.map((item, index) => (
                <div key={item.stage} className="relative rounded-lg border border-slate-200 bg-slate-50 p-3">
                  {index < dashboard.pipelineStages.length - 1 && (
                    <span className="absolute right-[-14px] top-1/2 hidden h-px w-7 bg-slate-300 md:block" />
                  )}
                  <p className="text-xs font-medium text-slate-500">{item.stage}</p>
                  <p className="mt-2 text-2xl font-semibold text-slate-950">{item.count}</p>
                  <p className="mt-1 text-xs text-slate-500">pools</p>
                </div>
              ))}
            </div>
          </Panel>
        </div>

        <Panel className="p-4">
          <div className="mb-4 flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-950">Asset Concentration</h2>
              <p className="text-xs text-slate-500">State and district concentration with risk indicators</p>
            </div>
            <span className="inline-flex w-fit items-center gap-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
              <MapPin className="h-4 w-4" />
              Top state concentration: {dashboard.topStateShareLabel}
            </span>
          </div>
          <div className="grid gap-4 xl:grid-cols-[0.75fr_1.25fr]">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <h3 className="mb-4 text-sm font-semibold text-slate-800">State-wise concentration</h3>
              <div className="space-y-3">
                {dashboard.stateConcentration.map((state) => (
                  <div key={state.region} className="rounded-md bg-white p-3">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-sm font-semibold text-slate-800">{state.region}</span>
                      <span className={`rounded-md border px-2 py-0.5 text-xs font-semibold ${riskClass(riskFromLabel(state.risk))}`}>{state.risk}</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100">
                      <div className="h-2 rounded-full bg-teal-500" style={{ width: state.share }} />
                    </div>
                    <div className="mt-2 grid grid-cols-3 gap-2 text-xs text-slate-500">
                      <span>{state.accounts} accounts</span>
                      <span>{state.amount}</span>
                      <span>{state.share}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="overflow-hidden rounded-lg border border-slate-200">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">District</th>
                    <th className="px-4 py-3">State</th>
                    <th className="px-4 py-3">Accounts</th>
                    <th className="px-4 py-3">Outstanding Amount</th>
                    <th className="px-4 py-3">% Total Pool</th>
                    <th className="px-4 py-3">Risk Indicator</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {dashboard.districtConcentration.map((row) => (
                    <tr key={row.district} className="bg-white">
                      <td className="px-4 py-3 font-medium text-slate-900">{row.district}</td>
                      <td className="px-4 py-3 text-slate-600">{row.state}</td>
                      <td className="px-4 py-3 text-slate-600">{row.accounts}</td>
                      <td className="px-4 py-3 text-slate-600">{row.amount}</td>
                      <td className="px-4 py-3 text-slate-600">{row.share}</td>
                      <td className="px-4 py-3">
                        <span className={`rounded-md border px-2 py-1 text-xs font-semibold ${riskClass(riskFromLabel(row.risk))}`}>{row.risk}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Panel>

        <div className="grid gap-4 xl:grid-cols-[0.75fr_1.25fr]">
          <Panel className="p-4">
            <div className="mb-4">
              <h2 className="text-base font-semibold text-slate-950">Risk Analytics</h2>
              <p className="text-xs text-slate-500">Policy controls and active risk alerts</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {dashboard.riskMetrics.map((metric) => (
                <div key={metric.label} className={`rounded-lg border p-3 ${metricToneClass(metric.tone)}`}>
                  <p className="text-xs text-slate-500">{metric.label}</p>
                  <p className="mt-2 text-2xl font-semibold text-slate-950">{metric.value}</p>
                  <p className="mt-1 text-xs text-slate-500">{metric.note}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 space-y-2">
              {dashboard.riskFlags.map((flag) => (
                <div key={flag} className="flex gap-2 rounded-md border border-red-100 bg-red-50 px-3 py-2 text-sm text-red-700">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{flag}</span>
                </div>
              ))}
            </div>
          </Panel>

          <Panel className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <div>
                <h2 className="text-base font-semibold text-slate-950">Recent Activity</h2>
                <p className="text-xs text-slate-500">Latest pool movement and credit actions</p>
              </div>
              <button className="rounded-md border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                View All
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">NBFC Name</th>
                    <th className="px-4 py-3">Pool ID</th>
                    <th className="px-4 py-3">Asset Type</th>
                    <th className="px-4 py-3">Pool Amount</th>
                    <th className="px-4 py-3">Risk Grade</th>
                    <th className="px-4 py-3">Current Status</th>
                    <th className="px-4 py-3">Last Updated</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {dashboard.recentActivity.map((row) => (
                    <tr key={row.pool} className="bg-white">
                      <td className="px-4 py-3 font-medium text-slate-900">{row.nbfc}</td>
                      <td className="px-4 py-3 text-[#0A4DA2]">{row.pool}</td>
                      <td className="px-4 py-3 text-slate-600">{row.asset}</td>
                      <td className="px-4 py-3 text-slate-600">{row.amount}</td>
                      <td className="px-4 py-3">
                        <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-semibold text-slate-700">{row.grade}</span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{row.status}</td>
                      <td className="px-4 py-3 text-slate-500">{row.updated}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        </div>
      </div>
    </main>
  );
}
