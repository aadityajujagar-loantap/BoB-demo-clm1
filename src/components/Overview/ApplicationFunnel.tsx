import { Download, TrendingUp, TrendingDown, Info, CheckCircle2, Clock, XCircle, FileCheck, Inbox } from 'lucide-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { exportToCSV } from '../../lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Cell } from 'recharts';

interface ApplicationFunnelProps {
  nbfcId: string;
  dateRange: { from: Date; to: Date };
  data?: any;
  onExport?: () => void;
}

export function ApplicationFunnel({ nbfcId, data, onExport }: ApplicationFunnelProps) {
  // Mock data
  //console.log('ApplicationFunnel',data);
  const receivedApplications = data?.totalApplications || 0;
  const pendingApplications = data?.totalPendingApplications || 0;
  const approvedApplications = data?.totalDisbursedApplications || 0;
  const rejectedApplications = data?.totalRejectedApplications || 0;

  const stageData = [
    { stage: 'Received', count: receivedApplications, icon: Inbox, color: '#6366f1', lightBg: 'bg-indigo-50', darkBg: 'bg-indigo-500', textColor: 'text-indigo-600' },
    { stage: 'Pending', count: pendingApplications, icon: Clock, color: '#f59e0b', lightBg: 'bg-amber-50', darkBg: 'bg-amber-500', textColor: 'text-amber-600' },
    { stage: 'Approved', count: approvedApplications, icon: CheckCircle2, color: '#14b8a6', lightBg: 'bg-teal-50', darkBg: 'bg-teal-500', textColor: 'text-teal-600' },
    { stage: 'Rejected', count: rejectedApplications, icon: XCircle, color: '#ef4444', lightBg: 'bg-red-50', darkBg: 'bg-red-500', textColor: 'text-red-600' },
  ];

  const totalApplications = receivedApplications;
  const approvalRate = totalApplications > 0 
    ? `${((approvedApplications / totalApplications) * 100).toFixed(1)}%` 
    : "Not Available";
  const rejectionRate = totalApplications > 0 
    ? `${((rejectedApplications / totalApplications) * 100).toFixed(1)}%` 
    : "Not Available";

  const formatGrowth = (value: number = 0) => {
    if (value > 0) return `+${value}%`;
    if (value < 0) return `${value}%`;
    return `0%`;
  };

  const kpis = [
    { label: 'Total  Applications', value: totalApplications?.toLocaleString(), change: formatGrowth(data?.applicationGrowth ?? 0), isPositive: (data?.applicationGrowth ?? 0) >= 0, icon: FileCheck, gradient: 'from-indigo-500 to-purple-600' },
    { label: 'Overall Approval Rate', value: approvalRate, change: formatGrowth(data?.applicationGrowth ?? 0), isPositive: (data?.disbursedGrowth ?? 0) >= 0, icon: CheckCircle2, gradient: 'from-teal-500 to-emerald-600' },
    { label: 'Overall Rejection Rate', value: rejectionRate, change: formatGrowth(data?.rejectedGrowth ?? 0), isPositive: (data?.rejectedGrowth ?? 0) <= 0, icon: XCircle, gradient: 'from-red-500 to-rose-600' },
  ];


  const handleExport = () => {
    if (onExport) {
      onExport();
      return;
    }
    const exportData = stageData.map(item => ({
      'Stage': item.stage,
      'Count': item.count,
      'Percentage': totalApplications > 0 ? `${((item.count / totalApplications) * 100).toFixed(1)}%` : '0.0%',
    }));
    exportToCSV(exportData, `application-conversion-${nbfcId}-${new Date().toISOString()}.csv`);
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const percentage = totalApplications > 0 ? ((payload[0].value / totalApplications) * 100).toFixed(1) : "0.0";
      return (
        <div className="bg-white p-3 rounded-lg shadow-lg border border-slate-200">
          <p className="font-medium text-slate-900 mb-1">{payload[0].payload.stage}</p>
          <p className="text-sm text-slate-600">Count: {payload[0].value.toLocaleString()}</p>
          <p className="text-sm text-slate-600">Percentage: {percentage}%</p>
        </div>
      );
    }
    return null;
  };

  return (
    <Card className="p-6 bg-gradient-to-br from-white to-slate-50/50 rounded-2xl shadow-lg border border-slate-200">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-indigo-100 rounded-lg">
            <FileCheck className="h-5 w-5 text-indigo-600" />
          </div>
          <div>
            <h2 className="text-slate-900">Application Lead Conversion</h2>
            <p className="text-sm text-slate-600">Track application journey and conversion metrics</p>
          </div>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger>
                <Info className="h-4 w-4 text-slate-400" />
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-sm">Application status tracking across all stages</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <Button variant="ghost" size="sm" onClick={handleExport} className="hover:bg-indigo-50">
          <Download className="h-4 w-4 mr-2" />
          Export Portfolio Summary
        </Button>
      </div>

      {/* KPI Summary Cards with Gradients */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-2">
        {kpis.map((kpi, index) => {
          const Icon = kpi.icon;
          return (
            <div key={index} className={`bg-gradient-to-br ${kpi.gradient} rounded-xl p-5 text-white shadow-md hover:shadow-xl transition-shadow`}>
              <div className="flex items-start justify-between mb-3">
                <Icon className="h-8 w-8 opacity-80" />
                <div className={`flex items-center gap-1 text-sm bg-white/20 px-2 py-1 rounded-full`}>
                  {kpi.isPositive ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
                  <span>{kpi.change}</span>
                </div>
              </div>
              <p className="text-white/80 text-sm mb-1">{kpi.label}</p>
              <p className="text-3xl font-semibold">{kpi.value}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* Stage Cards Grid */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm space-y-3">
          <h4 className="text-slate-700 mb-3 flex items-center gap-2">
            <div className="h-1 w-8 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"></div>
            Application Stages
          </h4>
          {stageData.map((item, index) => {
            const Icon = item.icon;
            const percentage = (totalApplications > 0 && item.count > 0)
              ? `${((item.count / totalApplications) * 100).toFixed(1)}%` 
              : "Not Available";

            return (
              <div
                key={item.stage}
                className={`${item.lightBg} rounded-xl p-4 border-2 border-transparent hover:border-slate-300 transition-all group cursor-pointer`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-3 ${item.darkBg} rounded-lg shadow-md group-hover:scale-110 transition-transform`}>
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-600">{item.stage}</p>
                      <p className="text-2xl font-semibold text-slate-900">{item?.count?.toLocaleString()}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`text-2xl font-bold ${item.textColor}`}>
                      {percentage}
                    </div>
                    {index > 0 && (
                      <p className="text-xs text-slate-500 mt-1">
                        {stageData[index - 1].count > 0 
                          ? `${((item.count / stageData[index - 1].count) * 100).toFixed(1)}% from prev` 
                          : "Not Available"}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bar Chart Visualization */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
          <h4 className="text-slate-700 mb-4 flex items-center gap-2">
            <div className="h-1 w-8 bg-gradient-to-r from-teal-500 to-emerald-500 rounded-full"></div>
            Stage Distribution
          </h4>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stageData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" tick={{ fill: '#64748b', fontSize: 12 }} />
                <YAxis dataKey="stage" type="category" tick={{ fill: '#64748b', fontSize: 12 }} width={80} />
                <RechartsTooltip content={<CustomTooltip />} />
                <Bar dataKey="count" radius={[0, 8, 8, 0]}>
                  {stageData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </Card>
  );
}
