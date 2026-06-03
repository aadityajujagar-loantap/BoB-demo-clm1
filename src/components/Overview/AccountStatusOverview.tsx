import { useState } from 'react';
import { Download, Info, Users, UserX, AlertTriangle } from 'lucide-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Sector } from 'recharts';
import { exportToCSV, formatCurrency } from '../../lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';
import { Switch } from '../ui/switch';
import { Label } from '../ui/label';

interface AccountStatusOverviewProps {
  nbfcId: string;
  dateRange: { from: Date; to: Date };
  data?: any;
}

export function AccountStatusOverview({ nbfcId, data }: AccountStatusOverviewProps) {

  const [showAmount, setShowAmount] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | undefined>(undefined);

  // Mock data
  const accountData = [
    {
      status: 'Active Accounts',
      count: data?.active_loans ?? 0,
      amount: data?.active_disbursed_amt ?? 0,
      color: '#14b8a6',
      gradient: 'from-teal-500 to-emerald-600',
      icon: Users,
      lightBg: 'bg-teal-50',
      darkBg: 'bg-teal-500',
    },
    {
      status: 'Closed Accounts',
      count: data?.closed_loans ?? 0,
      amount: data?.closed_disbursed_amt ?? 0,
      color: '#64748b',
      gradient: 'from-slate-500 to-slate-600',
      icon: UserX,
      lightBg: 'bg-slate-50',
      darkBg: 'bg-slate-500',
    },
    {
      status: 'NPA Accounts',
      count: data?.total_npa_accounts ?? 0,
      amount: data?.total_npa_disbursed_amt ?? 0,
      color: '#ef4444',
      gradient: 'from-red-500 to-rose-600',
      icon: AlertTriangle,
      lightBg: 'bg-red-50',
      darkBg: 'bg-red-500',
    },
  ];

  const chartData = accountData.map(item => ({
    name: item.status,
    value: showAmount ? item.amount : item.count,
    color: item.color,
  }));

  //const totalCount = accountData.reduce((sum, item) => sum + Number(item.count ?? 0),0);
  const totalCount = (data?.total_loans ?? 0);
  const totalAmount = (data?.total_disbursed_amt ?? 0);

  const handleExport = () => {
    const exportData = [
      {
        Status: 'Active Accounts',
        Count: data?.active_loans ?? 0,
        'Amount (₹)': data?.active_disbursed_amt ?? 0,
      },
      {
        Status: 'Closed Accounts',
        Count: data?.closed_loans ?? 0,
        'Amount (₹)': data?.closed_disbursed_amt ?? 0,
      },
      {
        Status: 'NPA Accounts',
        Count: data?.total_npa_accounts ?? 0,
        'Amount (₹)': data?.total_npa_disbursed_amt ?? 0,
      },
    ];

    exportToCSV(
      exportData,
      `account-status-${nbfcId}-${new Date().toISOString()}.csv`
    );
  };


  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = accountData.find(d => d.status === payload[0].name);
      return (
        <div className="bg-white p-4 rounded-xl shadow-xl border-2 border-slate-200">
          <p className="font-semibold text-slate-900 mb-2">{payload[0].name}</p>
          <div className="space-y-1">
            <p className="text-sm text-slate-600">
              <span className="font-medium">Count:</span> {(data?.count ?? 0).toLocaleString()}
            </p>
            <p className="text-sm text-slate-600">
              <span className="font-medium">Amount:</span> {formatCurrency(data?.amount || 0)}
            </p>
            <p className="text-sm text-slate-600">
              <span className="font-medium">Share:</span> {((payload[0].value / (showAmount ? totalAmount : totalCount)) * 100)?.toFixed(1)}%
            </p>
          </div>
        </div>
      );
    }
    return null;
  };

  const renderActiveShape = (props: any) => {
    const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill } = props;

    return (
      <g>
        <Sector
          cx={cx}
          cy={cy}
          innerRadius={innerRadius}
          outerRadius={outerRadius + 10}
          startAngle={startAngle}
          endAngle={endAngle}
          fill={fill}
        />
      </g>
    );
  };

  const RechartsPie = Pie as any;

  return (
    <Card className="p-6 bg-gradient-to-br from-white to-slate-50/50 rounded-2xl shadow-lg border border-slate-200 h-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-teal-100 rounded-lg">
            <Users className="h-5 w-5 text-teal-600" />
          </div>
          <div>
            <h3 className="text-slate-900">Account Status Overview</h3>
            <p className="text-sm text-slate-600">Portfolio distribution by status</p>
          </div>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger>
                <Info className="h-4 w-4 text-slate-400" />
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-sm">Distribution of accounts by current status</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <Button variant="ghost" size="sm" onClick={handleExport} className="hover:bg-teal-50">
          <Download className="h-4 w-4 mr-2" />
          Export
        </Button>
      </div>

      {/* Toggle Switch */}
      <div className="flex items-center justify-center gap-3 mb-6 p-3 bg-slate-100 rounded-lg">
        <Label htmlFor="amount-toggle" className={`text-sm cursor-pointer ${!showAmount ? 'text-slate-900 font-medium' : 'text-slate-600'}`}>
          Account Count
        </Label>
        <Switch
          id="amount-toggle"
          checked={showAmount}
          onCheckedChange={setShowAmount}
        />
        <Label htmlFor="amount-toggle" className={`text-sm cursor-pointer ${showAmount ? 'text-slate-900 font-medium' : 'text-slate-600'}`}>
          Amount Value
        </Label>
      </div>

      {/* Chart with Animation */}
      <div className="h-72 mb-6 relative">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <defs>
              {accountData.map((item, index) => (
                <linearGradient key={index} id={`gradient-${index}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={item.color} stopOpacity={1} />
                  <stop offset="100%" stopColor={item.color} stopOpacity={0.7} />
                </linearGradient>
              ))}
            </defs>
            <RechartsPie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={70}
              outerRadius={100}
              paddingAngle={3}
              dataKey="value"
              activeIndex={activeIndex}
              activeShape={renderActiveShape}
              onMouseEnter={(_: any, index: number) => setActiveIndex(index)}
              onMouseLeave={() => setActiveIndex(undefined)}
            >
              {chartData.map((_entry, index) => (
                <Cell key={`cell-${index}`} fill={`url(#gradient-${index})`} stroke="#fff" strokeWidth={2} />
              ))}
            </RechartsPie>
            <RechartsTooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>

        {/* Center Text */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
          <p className="text-sm text-slate-600 mb-1">Total</p>
          <p className="text-2xl font-bold text-slate-900">
            {showAmount
              ? formatCurrency(Number(totalAmount ?? 0)).split('.')[0]
              : Number(totalCount ?? 0).toLocaleString()
            }
          </p>

        </div>
      </div>

      {/* Status Cards with Gradients */}
      <div className="space-y-3">
        {accountData.map((item, index) => {
          const Icon = item.icon;

          return (
            <div
              key={index}
              className={`bg-gradient-to-r ${item.gradient} rounded-xl p-4 text-white shadow-md hover:shadow-lg transition-all cursor-pointer transform hover:scale-[1.02]`}
              onMouseEnter={() => setActiveIndex(index)}
              onMouseLeave={() => setActiveIndex(undefined)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm text-white/90 mb-0.5">{item.status}</p>
                    <div className="flex items-baseline gap-2">
                      <p className="text-xl font-bold">{(item.count ?? 0).toLocaleString()}</p>
                      <span className="text-xs text-white/80">accounts</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold mb-1">{formatCurrency(item.amount).split('.')[0]}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
