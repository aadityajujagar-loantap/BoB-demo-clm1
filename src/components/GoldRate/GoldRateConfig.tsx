import { useMemo, useState } from 'react';
import {
  RefreshCw,
  Download,
  FileText,
  FileSpreadsheet,
  TrendingUp,
  Calendar,
  Clock,
  User,
  Filter,
  CircleCheck,
  CircleX,
  CircleAlert,
  History,
} from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Separator } from '../ui/separator';
import { toast } from 'sonner';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';
import {
  mockCurrentGoldRate,
  mockIbjaGoldRateHistory,
  mockManualGoldRateHistory,
  type GoldRateRow,
  type GoldRateSource,
  type GoldRateStatus,
} from '@/lib/gold-rate-mocks';

type FilterSource = 'all' | GoldRateSource;

const formatRate = (value: number) =>
  `₹${value.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatDate = (value: string) => (value ? new Date(value).toLocaleDateString('en-GB') : '-');

function GoldRateConfig() {
  const [filterDateFrom, setFilterDateFrom] = useState('');
  const [filterDateTo, setFilterDateTo] = useState('');
  const [manual22K, setManual22K] = useState('');
  const [filterSource, setFilterSource] = useState<FilterSource>('all');
  const [showHistory, setShowHistory] = useState(false);
  const [manualHistory, setManualHistory] = useState<GoldRateRow[]>(mockManualGoldRateHistory);

  const manual24KPreview = useMemo(() => {
    const rate = Number(manual22K);
    return Number.isFinite(rate) && rate > 0 ? rate / 0.916667 : 0;
  }, [manual22K]);

  const allHistory = useMemo(() => {
    return [...mockIbjaGoldRateHistory, ...manualHistory].sort((a, b) => {
      const aTime = new Date(`${a.date}T${a.time}`).getTime();
      const bTime = new Date(`${b.date}T${b.time}`).getTime();
      return bTime - aTime;
    });
  }, [manualHistory]);

  const filteredHistory = useMemo(() => {
    return allHistory.filter((rate) => {
      if (filterSource !== 'all' && rate.source !== filterSource) return false;
      if (filterDateFrom && new Date(rate.date) < new Date(filterDateFrom)) return false;
      if (filterDateTo && new Date(rate.date) > new Date(filterDateTo)) return false;
      return true;
    });
  }, [allHistory, filterDateFrom, filterDateTo, filterSource]);

  const handleManualSubmit = () => {
    const rate22K = Number(manual22K);

    if (!manual22K || !Number.isFinite(rate22K)) {
      toast.error('Please enter a valid 22K gold rate.');
      return;
    }

    if (rate22K < 7000 || rate22K > 12000) {
      toast.error('Gold rate is outside the configured tolerance band.');
      return;
    }

    const now = new Date();
    const date = now.toISOString().slice(0, 10);
    const time = now.toTimeString().slice(0, 5);
    const newEntry: GoldRateRow = {
      id: `MAN-${Date.now()}`,
      date,
      time,
      rate24K: Number((rate22K / 0.916667).toFixed(2)),
      rate22K,
      source: 'Manual',
      status: 'Pending',
      enteredBy: 'BOM-DEMO',
      approvedBy: '-',
    };

    setManualHistory((current) => [newEntry, ...current]);
    setManual22K('');
    setShowHistory(true);
    setFilterSource('Manual');
    toast.success('Manual entry submitted for approval');
  };

  const handleExportCSV = () => {
    const headers = ['Date', 'Time', '24K Rate', '22K Rate', 'Source', 'Status', 'Entered By', 'Approved By'];
    const rows = filteredHistory.map((rate) => [
      rate.date,
      rate.time,
      rate.rate24K.toFixed(2),
      rate.rate22K.toFixed(2),
      rate.source,
      rate.status,
      rate.enteredBy,
      rate.approvedBy || '-',
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `gold-rates-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast.success('CSV exported successfully');
  };

  const handleExportExcel = () => {
    toast.info('Excel export queued');
  };

  const handleExportPDF = () => {
    toast.info('PDF export queued');
  };

  const getSourceBadge = (source: GoldRateSource) => {
    return source === 'IBJA' ? (
      <Badge variant="outline" className="border-blue-500 text-blue-700 bg-blue-50">IBJA</Badge>
    ) : (
      <Badge variant="outline" className="border-purple-500 text-purple-700 bg-purple-50">Manual</Badge>
    );
  };

  const getStatusBadge = (status: GoldRateStatus) => {
    if (status === 'Approved') {
      return (
        <Badge variant="outline" className="border-green-500 text-green-700 bg-green-50 gap-1">
          <CircleCheck className="h-3 w-3" />
          Approved
        </Badge>
      );
    }

    if (status === 'Rejected') {
      return (
        <Badge variant="outline" className="border-red-500 text-red-700 bg-red-50 gap-1">
          <CircleX className="h-3 w-3" />
          Rejected
        </Badge>
      );
    }

    return (
      <Badge variant="outline" className="border-amber-500 text-amber-700 bg-amber-50 gap-1">
        <CircleAlert className="h-3 w-3" />
        Pending
      </Badge>
    );
  };

  return (
    <div className="min-h-screen">
      <header>
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold black bg-clip-text">Gold Rate Management</h1>
              <p className="text-muted-foreground mt-1">22K & 24K Gold Rate - IBJA Integration</p>
            </div>
            <Button
              variant="outline"
              onClick={() => toast.success('Gold-rate feed refreshed from local data')}
              className="gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 space-y-6">
        <div className="grid md:grid-cols-2 gap-2">
          <Card className="border-2 border-amber-200 bg-gradient-to-br from-amber-50 to-white shadow-lg p-2">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-amber-900">24K Gold Rate</CardTitle>
                {getSourceBadge('IBJA')}
              </div>
              <CardDescription>Current market rate per gram</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-baseline gap-2 px-6">
                <span className="text-4xl font-bold text-amber-900">{formatRate(mockCurrentGoldRate.gold_rate_24)}</span>
                <span className="text-muted-foreground">/gm</span>
              </div>
              <Separator />
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="w-4 h-4" />
                  <span>Last Updated: {formatDate(mockCurrentGoldRate.entry_date)}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Clock className="w-4 h-4" />
                  <span>Rate Time: {mockCurrentGoldRate.entry_time}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <User className="w-4 h-4" />
                  <span>Updated By: IBJA_SYNC</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-yellow-200 bg-gradient-to-br from-yellow-50 to-white shadow-lg p-2">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-yellow-900">22K Gold Rate</CardTitle>
                {getSourceBadge('IBJA')}
              </div>
              <CardDescription>Current market rate per gram</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-baseline gap-2 px-6">
                <span className="text-4xl font-bold text-yellow-900">{formatRate(mockCurrentGoldRate.gold_rate_22)}</span>
                <span className="text-muted-foreground">/gm</span>
              </div>
              <Separator />
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="w-4 h-4" />
                  <span>Last Updated: {formatDate(mockCurrentGoldRate.entry_date)}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Clock className="w-4 h-4" />
                  <span>Rate Time: {mockCurrentGoldRate.entry_time}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <User className="w-4 h-4" />
                  <span>Updated By: IBJA_SYNC</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="border-green-200 bg-gradient-to-br from-green-50 to-white shadow-md p-2">
          <CardHeader>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-600" />
              <CardTitle className="text-green-900">Last 30 Days Average (IBJA)</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6 px-6">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">24K Average</p>
                <p className="text-2xl font-bold text-green-900">{formatRate(mockCurrentGoldRate.avg_24k)}/gm</p>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">22K Average</p>
                <p className="text-2xl font-bold text-green-900">{formatRate(mockCurrentGoldRate.avg_22k)}/gm</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-amber-200 shadow-md">
          <CardHeader>
            <CardTitle className="text-amber-900">Manual Gold Rate Entry</CardTitle>
            <CardDescription>Enter 22K rates manually for approval</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-8 px-6">
              <div className="md:col-span-2 space-y-2">
                <Input
                  id="manual22K"
                  type="number"
                  step="0.01"
                  placeholder="Enter 22K rate"
                  value={manual22K}
                  onChange={(event) => setManual22K(event.target.value)}
                />
                {manual24KPreview > 0 && (
                  <p className="text-xs text-muted-foreground">Derived 24K equivalent: {formatRate(manual24KPreview)}/gm</p>
                )}
              </div>

              <Button onClick={handleManualSubmit} className="text-white hover:bg-[#1B4E9B] bg-[#00ADEF] w-full">
                Submit for Approval
              </Button>
            </div>
          </CardContent>
        </Card>

        {!showHistory && (
          <div className="flex justify-center">
            <Button
              onClick={() => setShowHistory(true)}
              className="text-white hover:bg-[#1B4E9B] bg-[#00ADEF]"
              size="lg"
            >
              <History className="w-5 h-5 mr-2" />
              View Gold Rate History
            </Button>
          </div>
        )}

        {showHistory && (
          <Card className="shadow-md">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Gold Rate History</CardTitle>
                  <CardDescription>Complete audit trail of gold rate entries</CardDescription>
                </div>
                <TooltipProvider>
                  <div className="flex gap-2">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="outline" size="sm" onClick={handleExportCSV}>
                          <FileText className="w-4 h-4 mr-2" />
                          CSV
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Export as CSV</TooltipContent>
                    </Tooltip>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="outline" size="sm" onClick={handleExportExcel}>
                          <FileSpreadsheet className="w-4 h-4 mr-2" />
                          Excel
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Export as Excel</TooltipContent>
                    </Tooltip>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="outline" size="sm" onClick={handleExportPDF}>
                          <Download className="w-4 h-4 mr-2" />
                          PDF
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Export as PDF</TooltipContent>
                    </Tooltip>
                  </div>
                </TooltipProvider>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
                <Filter className="w-4 h-4 text-muted-foreground" />
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 flex-1">
                  <Select value={filterSource} onValueChange={(value) => setFilterSource(value as FilterSource)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Source" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Sources</SelectItem>
                      <SelectItem value="IBJA">IBJA</SelectItem>
                      <SelectItem value="Manual">Manual</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input
                    type="date"
                    placeholder="From Date"
                    value={filterDateFrom}
                    onChange={(event) => setFilterDateFrom(event.target.value)}
                  />
                  <Input
                    type="date"
                    placeholder="To Date"
                    value={filterDateTo}
                    onChange={(event) => setFilterDateTo(event.target.value)}
                  />
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setFilterSource('all');
                    setFilterDateFrom('');
                    setFilterDateTo('');
                  }}
                >
                  Clear
                </Button>
              </div>

              <div className="rounded-md border max-h-[500px] overflow-auto">
                <Table>
                  <TableHeader className="sticky top-0 bg-background z-10">
                    <TableRow>
                      <TableHead className="pl-5">Date</TableHead>
                      <TableHead>Time</TableHead>
                      <TableHead>24K Rate</TableHead>
                      <TableHead>22K Rate</TableHead>
                      <TableHead>Source</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Updated By</TableHead>
                      <TableHead>Approved By</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredHistory.length > 0 ? (
                      filteredHistory.map((rate) => (
                        <TableRow key={rate.id}>
                          <TableCell className="pl-5">{formatDate(rate.date)}</TableCell>
                          <TableCell>{rate.time}</TableCell>
                          <TableCell>{formatRate(rate.rate24K)}</TableCell>
                          <TableCell>{formatRate(rate.rate22K)}</TableCell>
                          <TableCell>{getSourceBadge(rate.source)}</TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              {getStatusBadge(rate.status)}
                              {rate.rejectionReason && (
                                <div className="text-xs text-red-600">{rate.rejectionReason}</div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>{rate.enteredBy}</TableCell>
                          <TableCell>{rate.approvedBy || '-'}</TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-8">
                          No records found
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}

export default GoldRateConfig;
