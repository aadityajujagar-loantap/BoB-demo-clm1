import { Download, Info, DollarSign, Receipt, BarChart3, Users } from 'lucide-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { ComposedChart, Area, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, Line } from 'recharts';
import { exportToCSV, formatCurrency, formatLargeNumber } from '../../lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';

interface ServiceFeeSectionProps {
  nbfcId: string;
  dateRange: { from: Date; to: Date };
  data: any;
}

export function ServiceFeeSection({ nbfcId, data }: ServiceFeeSectionProps) {
  if (!data) {
    return <div className="p-6">Loading collections...</div>;
  }

  const currentMonthServiceFeeAccountCnt = data?.currentMonthServiceFeeAccountCnt ?? 0;
  const currentMonthServiceFeeAmount = data?.currentMonthServiceFeeAmount ?? 0;

  const totalFeeAmount = data?.totalServiceFeeAmount ?? 0;
  const totalAccounts = data?.totalServiceFeeCount ?? 0;
  const avgFeePerAccount = data?.avgServiceFeePerLoan ?? 0;


  const monthlyData = (() => {
    const result: any[] = [];

    const today = new Date();
    const start = new Date(today.getFullYear(), today.getMonth() - 11, 1);
    const end = new Date(today.getFullYear(), today.getMonth(), 1);

    const apiData = data?.last12MonthsTrend || [];

    // Convert to Map for quick lookup
    const dataMap = new Map<string, any>(
      apiData.map((item: any) => [item.month, item])
    );

    let current = new Date(start);

    while (current <= end) {
      const year = current.getFullYear();
      const monthNumber = (current.getMonth() + 1).toString().padStart(2, '0');
      const key = `${year}-${monthNumber}`;

      const existing = dataMap.get(key);

      result.push({
        month: `${current.toLocaleString('default', { month: 'short' })}-${year}`,
        amount: Number(existing?.amount ?? 0),
        accounts: Number(existing?.accounts ?? 0),
        avgFee:
          Number(existing?.accounts ?? 0) > 0
            ? Number(existing?.amount ?? 0) /
            Number(existing?.accounts ?? 0)
            : 0,
      });


      current.setMonth(current.getMonth() + 1);
    }

    return result;
  })();


  const handleExport = () => {
    const exportData = monthlyData.map(item => ({
      'Month': item.month,
      'Service Fee Amount (₹)': item.amount,
      'Accounts Charged': item.accounts,
      'Avg Fee Per Account (₹)': item.avgFee,
    }));
    exportToCSV(exportData, `service-fee-${nbfcId}-${new Date().toISOString()}.csv`);
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-4 rounded-xl shadow-xl border-2 border-slate-200">
          <p className="font-semibold text-slate-900 mb-3">{data.month}</p>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-indigo-500 rounded-full"></div>
              <p className="text-sm text-slate-600">
                Fee Amount: <span className="font-medium text-slate-900">{formatCurrency(data.amount)}</span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-teal-500 rounded-full"></div>
              <p className="text-sm text-slate-600">
                Accounts: <span className="font-medium text-slate-900">{data.accounts.toLocaleString()}</span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
              <p className="text-sm text-slate-600">
                Avg Fee: <span className="font-medium text-slate-900">{formatCurrency(data.avgFee)}</span>
              </p>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <Card className="p-6 bg-gradient-to-br from-white to-slate-50/50 rounded-2xl shadow-lg border border-slate-200">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-indigo-100 rounded-lg">
            <Receipt className="h-5 w-5 text-indigo-600" />
          </div>
          <div>
            <h3 className="text-slate-900">Service Fee Analytics</h3>
            <p className="text-sm text-slate-600">Revenue tracking and account coverage metrics</p>
          </div>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger>
                <Info className="h-4 w-4 text-slate-400" />
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-sm">Track service fee revenue and account coverage trends</p>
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
      <div className="grid grid-cols-4 gap-3 mb-6">
        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl p-4 text-white shadow-md hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <DollarSign className="h-7 w-7 opacity-80" />

          </div>
          <p className="text-xs text-white/80 mb-1">Total Fee (12M)</p>
          <p className="text-xl font-bold">{formatLargeNumber(totalFeeAmount)}</p>
          <p className="text-xs text-white/90 mt-1">YTD Revenue</p>
        </div>

        <div className="bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl p-4 text-white shadow-md hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <Users className="h-7 w-7 opacity-80" />

          </div>
          <p className="text-xs text-white/80 mb-1">Total Accounts (12M)</p>
          <p className="text-xl font-bold">{totalAccounts.toLocaleString()}</p>
          <p className="text-xs text-white/90 mt-1">Coverage Base</p>
        </div>

        <div className="bg-gradient-to-br from-teal-500 to-emerald-600 rounded-xl p-4 text-white shadow-md hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <BarChart3 className="h-7 w-7 opacity-80" />
            {/*<div className="flex items-center gap-1 text-xs bg-white/20 px-2 py-1 rounded-full backdrop-blur-sm">
              <TrendingUp className="h-3 w-3" />
              <span>+1.8%</span>
            </div>*/}
          </div>
          <p className="text-xs text-white/80 mb-1">Avg Fee/Account</p>
          <p className="text-xl font-bold">{formatCurrency(avgFeePerAccount)}</p>
          <p className="text-xs text-white/90 mt-1">Average Rate</p>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl p-4 text-white shadow-md hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <Receipt className="h-7 w-7 opacity-80" />
            <div className="bg-white/20 px-2 py-1 rounded-full text-xs backdrop-blur-sm">Latest</div>
          </div>
          <p className="text-xs text-white/80 mb-1">This Month Fee</p>
          <p className="text-xl font-bold">{formatLargeNumber(currentMonthServiceFeeAmount)}</p>
          <p className="text-xs text-white/90 mt-1">{currentMonthServiceFeeAccountCnt.toLocaleString()} accounts</p>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
        <h4 className="text-slate-700 mb-4 flex items-center gap-2">
          <div className="h-1 w-8 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"></div>
          Revenue & Account Growth Analysis
        </h4>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={monthlyData}>
              <defs>
                <linearGradient id="colorServiceFee" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="month"
                tick={{ fill: '#64748b', fontSize: 11 }}
                tickLine={{ stroke: '#cbd5e1' }}
              />
              <YAxis
                yAxisId="left"
                tick={{ fill: '#64748b', fontSize: 11 }}
                tickLine={{ stroke: '#cbd5e1' }}
                tickFormatter={(value) => {
                  if (value >= 10000000) return `₹${(value / 10000000)?.toFixed(0)}Cr`;
                  if (value >= 100000) return `₹${(value / 100000)?.toFixed(0)}L`;
                  if (value >= 1000) return `₹${(value / 1000)?.toFixed(0)}K`;
                  return `₹${value}`;
                }}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                tick={{ fill: '#64748b', fontSize: 11 }}
                tickLine={{ stroke: '#cbd5e1' }}
              />
              <RechartsTooltip content={<CustomTooltip />} />
              <Legend
                wrapperStyle={{ paddingTop: '20px' }}
                iconType="circle"
              />
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="amount"
                fill="url(#colorServiceFee)"
                stroke="#6366f1"
                strokeWidth={3}
                name="Service Fee Amount"
              />
              <Bar
                yAxisId="right"
                dataKey="accounts"
                fill="#14b8a6"
                name="Accounts Charged"
                radius={[8, 8, 0, 0]}
                opacity={0.7}
              />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="avgFee"
                stroke="#a855f7"
                strokeWidth={2}
                strokeDasharray="5 5"
                name="Avg Fee Per Account"
                dot={{ fill: '#a855f7', r: 3 }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Growth Insights 
      <div className="mt-6 grid grid-cols-2 gap-4">
        <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg p-4 border border-indigo-200">
          <div className="flex items-start gap-2">
            {/*<div className="w-1 h-1 rounded-full bg-indigo-500 mt-2 flex-shrink-0"></div>
            <p className="text-sm text-slate-700">
              <span className="font-semibold text-indigo-700">Revenue Trend:</span> Service fee revenue shows {amountGrowth >= 0 ? 'positive' : 'negative'} MoM growth at {Math.abs(amountGrowth)?.toFixed(1)}%, driven by expanding account coverage.
            </p>
          </div>
        </div>
        <div className="bg-gradient-to-r from-teal-50 to-emerald-50 rounded-lg p-4 border border-teal-200">
          <div className="flex items-start gap-2">
            <div className="w-1 h-1 rounded-full bg-teal-500 mt-2 flex-shrink-0"></div>
            <p className="text-sm text-slate-700">
              <span className="font-semibold text-teal-700">Account Coverage:</span> Currently charging {lastMonthAccounts.toLocaleString()} active accounts with stable avg fee rate of {formatCurrency(avgFeePerAccount)}.
            </p>
          </div>
        </div>
      </div> */}
    </Card>
  );
}
