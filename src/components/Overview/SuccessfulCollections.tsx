import { Download, Info, Coins, BarChart3 } from 'lucide-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { ComposedChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, Area } from 'recharts';
import { exportToCSV, formatCurrency, formatLargeNumber } from '../../lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';

interface SuccessfulCollectionsProps {
  nbfcId: string;
  dateRange: { from: Date; to: Date };
  data: any;
}

export function SuccessfulCollections({ nbfcId, data }: SuccessfulCollectionsProps) {

  if (!data) {
    return <div className="p-6">Loading collections...</div>;
  }

  const totalCollectionAmount = data?.totalCollectionAmount || 0;
  const totalCollectionAccounts = data?.totalCollectionsCount || 0;
  const avgCollectionPerAccount = data?.avgCollectionPerLoan || 0;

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
        amount: Number(existing?.amount ?? 0),   // convert string to number
        accounts: Number(existing?.accounts ?? 0),
      });

      current.setMonth(current.getMonth() + 1);
    }

    return result;
  })();


  const latestMonth =
    monthlyData.length > 0
      ? monthlyData[monthlyData.length - 1]
      : { month: "", amount: 0, accounts: 0 };


  const handleExport = () => {
    const exportData = monthlyData.map(item => ({
      'Month': item.month,
      'Collection Amount (₹)': item.amount,
      'Collection Accounts': item.accounts,
    }));
    exportToCSV(exportData, `successful-collections-${nbfcId}-${new Date().toISOString()}.csv`);
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-4 rounded-xl shadow-xl border-2 border-slate-200">
          <p className="font-semibold text-slate-900 mb-3">{payload[0].payload.month}</p>
          <div className="space-y-2">
            {payload.map((entry: any, index: number) => (
              <div key={index} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }}></div>
                <p className="text-sm text-slate-600">
                  {entry.name}: <span className="font-medium text-slate-900">
                    {entry.name.includes('Amount')
                      ? formatCurrency(entry.value)
                      : entry.value.toLocaleString()}
                  </span>
                </p>
              </div>
            ))}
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
          <div className="p-2 bg-teal-100 rounded-lg">
            <Coins className="h-5 w-5 text-teal-600" />
          </div>
          <div>
            <h3 className="text-slate-900">Successful Collections</h3>
            <p className="text-sm text-slate-600">Month-wise collection performance tracking</p>
          </div>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger>
                <Info className="h-4 w-4 text-slate-400" />
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-sm">Track monthly collection performance and account reach</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <Button variant="ghost" size="sm" onClick={handleExport} className="hover:bg-teal-50">
          <Download className="h-4 w-4 mr-2" />
          Export
        </Button>
      </div>

      {/* Summary KPI Cards with Gradients */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        <div className="bg-gradient-to-br from-teal-500 to-emerald-600 rounded-xl p-4 text-white shadow-md hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <Coins className="h-7 w-7 opacity-80" />
            <div className="bg-white/20 px-2 py-1 rounded-full text-xs backdrop-blur-sm">YTD</div>
          </div>
          <p className="text-xs text-white/80 mb-1">Total Collections</p>
          <p className="text-xl font-bold">{formatLargeNumber(totalCollectionAmount)}</p>
          {/*
          <div className="flex items-center gap-1 text-xs mt-1 text-white/90">
            <TrendingUp className="h-3 w-3" />
            <span>+8.4% YoY</span>
          </div>*/}
        </div>

        <div className="bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl p-4 text-white shadow-md hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <BarChart3 className="h-7 w-7 opacity-80" />
            <div className="bg-white/20 px-2 py-1 rounded-full text-xs backdrop-blur-sm">YTD</div>
          </div>
          <p className="text-xs text-white/80 mb-1">Total Accounts</p>
          <p className="text-xl font-bold">{totalCollectionAccounts.toLocaleString()}</p>
          {/*<div className="flex items-center gap-1 text-xs mt-1 text-white/90">
            <TrendingUp className="h-3 w-3" />
            <span>+6.2% YoY</span>
          </div>*/}
        </div>

        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl p-4 text-white shadow-md hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <Coins className="h-7 w-7 opacity-80" />
            <div className="bg-white/20 px-2 py-1 rounded-full text-xs backdrop-blur-sm">Avg</div>
          </div>
          <p className="text-xs text-white/80 mb-1">Per Account</p>
          <p className="text-xl font-bold">{formatLargeNumber(avgCollectionPerAccount)}</p>
          {/*<div className="flex items-center gap-1 text-xs mt-1 text-white/90">
            <TrendingUp className="h-3 w-3" />
            <span>+2.1% YoY</span>
          </div>*/}
        </div>

        <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl p-4 text-white shadow-md hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <BarChart3 className="h-7 w-7 opacity-80" />
            <div className="bg-white/20 px-2 py-1 rounded-full text-xs backdrop-blur-sm">Latest</div>
          </div>
          <p className="text-xs text-white/80 mb-1">This Month</p>
          <p className="text-xl font-bold">{formatLargeNumber(latestMonth.amount)}</p>
          <p className="text-xs text-white/90 mt-1">{latestMonth.accounts.toLocaleString()} accounts</p>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
        <h4 className="text-slate-700 mb-4 flex items-center gap-2">
          <div className="h-1 w-8 bg-gradient-to-r from-teal-500 to-emerald-500 rounded-full"></div>
          Collection Trend Analysis
        </h4>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={monthlyData}>
              <defs>
                <linearGradient id="colorCollectionAmount" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#14b8a6" stopOpacity={0.05} />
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
                fill="url(#colorCollectionAmount)"
                stroke="#14b8a6"
                strokeWidth={3}
                name="Collection Amount"
              />
              <Bar
                yAxisId="right"
                dataKey="accounts"
                fill="#60a5fa"
                name="Collection Accounts"
                radius={[8, 8, 0, 0]}
                opacity={0.8}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Insights */}
      <div className="mt-6 grid grid-cols-2 gap-4">
        <div className="bg-gradient-to-r from-teal-50 to-emerald-50 rounded-lg p-4 border border-teal-200">
          <div className="flex items-start gap-2">
            <div className="w-1 h-1 rounded-full bg-teal-500 mt-2 flex-shrink-0"></div>
            <p className="text-sm text-slate-700">
              <span className="font-semibold text-teal-700">Collection Efficiency:</span> Maintaining strong collection momentum with {latestMonth.accounts.toLocaleString()} successful accounts in latest month.
            </p>
          </div>
        </div>
        <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg p-4 border border-blue-200">
          <div className="flex items-start gap-2">
            <div className="w-1 h-1 rounded-full bg-blue-500 mt-2 flex-shrink-0"></div>
            <p className="text-sm text-slate-700">
              <span className="font-semibold text-blue-700">Performance Trend:</span> YoY growth of demonstrates robust collection capability and account penetration.
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}
