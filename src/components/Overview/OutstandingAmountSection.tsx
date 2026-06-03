import { Download, Info, TrendingUp, Wallet, IndianRupee } from 'lucide-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, ComposedChart, Line } from 'recharts';
import { exportToCSV, formatCurrency, formatLargeNumber } from '../../lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';

interface OutstandingAmountSectionProps {
  nbfcId: string;
  dateRange: { from: Date; to: Date };
  data: any;
}

export function OutstandingAmountSection({ nbfcId, data }: OutstandingAmountSectionProps) {
  // Generate mock monthly data
  const monthlyData =
    data?.monthly_summary?.map((item: any) => {
      const date = new Date(item.month + "-01");

      const formattedMonth = date.toLocaleString("en-IN", {
        month: "short",
        year: "numeric",
      });

      return {
        month: formattedMonth,   //Dec 2025
        amount: Number(item.total_sanction_amount),
        accounts: Number(item.new_accounts),
      };
    }) ?? [];

  const totalOutstanding = data?.total_outstanding ?? 0;

  //const totalOutstanding = monthlyData[monthlyData.length - 1].amount;
  const totalAccounts = data?.total_loans ?? 0;
  const avgOutstanding = data?.avg_outstanding_per_account ?? 0;

  // Calculate growth safely
  let growth = "0.0";

  if (monthlyData.length > 1) {
    const currentMonthAmount =
      monthlyData[monthlyData.length - 1]?.amount ?? 0;

    const prevMonthAmount =
      monthlyData[monthlyData.length - 2]?.amount ?? 0;

    if (prevMonthAmount > 0) {
      growth = (
        ((currentMonthAmount - prevMonthAmount) / prevMonthAmount) *
        100
      )?.toFixed(1);
    }
  }


  const handleExport = () => {
    const exportData = monthlyData.map((item: any) => ({
      'Month': item.month,
      'Outstanding Amount (₹)': item.amount,
      'Outstanding Accounts': item.accounts,
    }));
    exportToCSV(exportData, `outstanding-amount-${nbfcId}-${new Date().toISOString()}.csv`);
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-4 rounded-xl shadow-xl border-2 border-slate-200">
          <p className="font-semibold text-slate-900 mb-3">{payload[0].payload.month}</p>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-indigo-500 rounded-full"></div>
              <p className="text-sm text-slate-600">
                Amount: <span className="font-medium text-slate-900">{formatCurrency(payload[0].value)}</span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
              <p className="text-sm text-slate-600">
                Accounts: <span className="font-medium text-slate-900">{payload[0].payload.accounts.toLocaleString()}</span>
              </p>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <Card className="p-6 bg-gradient-to-br from-white to-slate-50/50 rounded-2xl shadow-lg border border-slate-200 h-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-indigo-100 rounded-lg">
            <Wallet className="h-5 w-5 text-indigo-600" />
          </div>
          <div>
            <h3 className="text-slate-900">Outstanding Portfolio</h3>
            <p className="text-sm text-slate-600">Month-wise trends & analysis</p>
          </div>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger>
                <Info className="h-4 w-4 text-slate-400" />
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-sm">Month-wise outstanding portfolio trends</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <Button variant="ghost" size="sm" onClick={handleExport} className="hover:bg-indigo-50">
          <Download className="h-4 w-4 mr-2" />
          Export
        </Button>
      </div>

      {/* Summary KPI Cards with Gradients */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl p-4 text-white shadow-md">
          <div className="flex items-center justify-between mb-2">
            <IndianRupee className="h-7 w-7 opacity-80" />
            <div className="flex items-center gap-1 bg-white/20 px-2 py-1 rounded-full text-xs backdrop-blur-sm">
              <TrendingUp className="h-3 w-3" />
              <span>+{growth}%</span>
            </div>
          </div>
          <p className="text-xs text-white/80 mb-1">Total Outstanding</p>
          <p className="text-xl font-bold">{formatLargeNumber(totalOutstanding)}</p>
        </div>

        <div className="bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl p-4 text-white shadow-md">
          <div className="flex items-center justify-between mb-2">
            <Wallet className="h-7 w-7 opacity-80" />
            <div className="flex items-center gap-1 bg-white/20 px-2 py-1 rounded-full text-xs backdrop-blur-sm">
              <TrendingUp className="h-3 w-3" />
              <span>+2.8%</span>
            </div>
          </div>
          <p className="text-xs text-white/80 mb-1">Total Accounts</p>
          <p className="text-xl font-bold">{totalAccounts.toLocaleString()}</p>
        </div>

        <div className="bg-gradient-to-br from-teal-500 to-emerald-600 rounded-xl p-4 text-white shadow-md">
          <div className="flex items-center justify-between mb-2">
            <IndianRupee className="h-7 w-7 opacity-80" />
            <div className="flex items-center gap-1 bg-white/20 px-2 py-1 rounded-full text-xs backdrop-blur-sm">
              <TrendingUp className="h-3 w-3" />
              <span>+2.3%</span>
            </div>
          </div>
          <p className="text-xs text-white/80 mb-1">Avg Per Account</p>
          <p className="text-xl font-bold">{formatLargeNumber(avgOutstanding)}</p>
        </div>
      </div>

      {/* Chart with Gradient */}
      <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
        <h4 className="text-slate-700 mb-4 flex items-center gap-2">
          <div className="h-1 w-8 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"></div>
          12-Month Trend Analysis
        </h4>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={monthlyData}>
              <defs>
                <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0.1} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="month"
                tick={{ fill: '#64748b', fontSize: 11 }}
                tickLine={{ stroke: '#cbd5e1' }}
              />
              <YAxis
                tick={{ fill: '#64748b', fontSize: 11 }}
                tickLine={{ stroke: '#cbd5e1' }}
                tickFormatter={(value) => {
                  if (value >= 10000000) return `₹${(value / 10000000)?.toFixed(0)}Cr`;
                  if (value >= 100000) return `₹${(value / 100000)?.toFixed(0)}L`;
                  return `₹${value}`;
                }}
              />
              <RechartsTooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="amount"
                stroke="#6366f1"
                strokeWidth={3}
                fill="url(#colorAmount)"
              />
              <Line
                type="monotone"
                dataKey="accounts"
                stroke="#a855f7"
                strokeWidth={2}
                dot={{ fill: '#a855f7', r: 3 }}
                yAxisId="right"
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                tick={{ fill: '#a855f7', fontSize: 11 }}
                tickLine={{ stroke: '#cbd5e1' }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Insight Box */}
      <div className="mt-4 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg p-3 border border-indigo-200">
        <div className="flex items-start gap-2">
          <div className="w-1 h-1 rounded-full bg-indigo-500 mt-2 flex-shrink-0"></div>
          <p className="text-sm text-slate-700">
            <span className="font-semibold text-indigo-700">Growth Insight:</span> Outstanding portfolio increased by {growth}% from previous month, with steady account base growth maintaining healthy average ticket size.
          </p>
        </div>
      </div>
    </Card>
  );
}
