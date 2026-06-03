import { useState } from 'react';
import { useEffect } from "react";
import { Download, RefreshCw, CheckCircle2, Info, Building2, CreditCard } from 'lucide-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { formatCurrency } from '../../lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, } from '../ui/select';
import { useGetEscrowAccountSummaryQuery, useRefreshEscrowAccountsMutation } from '@/redux/features/dashboard/dashboard.api';

interface EscrowAccountUtilityProps {
  nbfcId: string;
}

export function EscrowAccountUtility({ nbfcId }: EscrowAccountUtilityProps) {
  const [, setLastUpdated] = useState(new Date());
  const { data, refetch: refetchEscrow } = useGetEscrowAccountSummaryQuery(nbfcId);

  const [selectedDisbursementAccount, setSelectedDisbursementAccount] = useState<string | null>(null);
  const [selectedCollectionAccount, setSelectedCollectionAccount] = useState<string | null>(null);

  const disbursementAccounts = data?.data?.disbursement_accounts ?? [];
  const collectionAccounts = data?.data?.collection_accounts ?? [];

  const [refreshEscrowAccounts, { isLoading }] = useRefreshEscrowAccountsMutation();


  
  useEffect(() => {
    if (disbursementAccounts.length > 0) {
      setSelectedDisbursementAccount(disbursementAccounts[0].id.toString());
    }

    if (collectionAccounts.length > 0) {
      setSelectedCollectionAccount(collectionAccounts[0].id.toString());
    }
  }, [data, refetchEscrow]);

  // Helper function to format date
  const formatDate = (date: Date) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = months[date.getMonth()];
    const day = date.getDate().toString().padStart(2, '0');
    const year = date.getFullYear();
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const seconds = date.getSeconds().toString().padStart(2, '0');
    return `${month} ${day}, ${year} at ${hours}:${minutes}:${seconds}`;
  };
  const formatDbDate = (dateString: string) => {
    if (!dateString) return '';

    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const seconds = date.getSeconds().toString().padStart(2, '0');

    return `${day}-${month}-${year} ${hours}:${minutes}:${seconds}`;
  };

  const selectedDisb = disbursementAccounts.find(
    (acc: any) => acc.id.toString() === selectedDisbursementAccount
  );

  const selectedColl = collectionAccounts.find(
    (acc: any) => acc.id.toString() === selectedCollectionAccount
  );

  const maskAccount = (acc: string) =>
    'XXXX XXXX ' + acc.slice(-4);

  const escrowAccounts = [
    {
      type: 'Disbursement Escrow Account',
      //accountNumber: selectedDisb?.escrow_account_number || '',
      accountNumber: selectedDisb?.escrow_account_number ? maskAccount(selectedDisb.escrow_account_number) : '',
      balance: Number(selectedDisb?.actual_balance || 0),
      created_at: selectedDisb?.created_at ? new Date(selectedDisb.created_at) : null,
      gradient: 'from-indigo-500 to-purple-600',
      iconBg: 'bg-indigo-100',
      iconColor: 'text-indigo-600',
      accounts: disbursementAccounts,
      selectedAccount: selectedDisbursementAccount,
      setSelectedAccount: setSelectedDisbursementAccount,
    },
    {
      type: 'Collection Escrow Account',
      //accountNumber: selectedColl?.escrow_account_number || '',
      accountNumber: selectedColl?.escrow_account_number ? maskAccount(selectedColl.escrow_account_number) : '',
      balance: Number(selectedColl?.actual_balance || 0),
      created_at: selectedColl?.created_at ? new Date(selectedColl.created_at) : null,
      gradient: 'from-teal-500 to-emerald-600',
      iconBg: 'bg-teal-100',
      iconColor: 'text-teal-600',
      accounts: collectionAccounts,
      selectedAccount: selectedCollectionAccount,
      setSelectedAccount: setSelectedCollectionAccount,
    },
  ];

  const handleRefresh = async () => {
    try {
      await refreshEscrowAccounts().unwrap();
      refetchEscrow(); // Ensure we get the latest data after refresh
      setLastUpdated(new Date());
    } catch (error) {
      console.error("Refresh failed:", error);
    }
  };


  const handleExport = () => {
    const allAccounts = [
      ...disbursementAccounts.map((acc: any) => ({
        escrowType: 'Disbursement Escrow Account',
        accountNumber: acc.escrow_account_number,
        balance: Number(acc.actual_balance || 0),
        createdAt: acc.created_at,
      })),
      ...collectionAccounts.map((acc: any) => ({
        escrowType: 'Collection Escrow Account',
        accountNumber: acc.escrow_account_number,
        balance: Number(acc.actual_balance || 0),
        createdAt: acc.created_at,
      })),
    ];

    if (allAccounts.length === 0) return;

    const headers = [
      'Escrow Type',
      'Bank Name',
      'Account Number',
      'Current Balance (₹)',
      'Date (Last Updated)',
    ];

    const rows = allAccounts.map(acc => [
      acc.escrowType,
      'Bank of Maharashtra',
      `"${acc.accountNumber}"`, // keeps leading zeros safe
      acc.balance,
      acc.createdAt ? formatDbDate(acc.createdAt) : '',
    ]);

    const csvContent =
      [headers, ...rows]
        .map(row => row.join(','))
        .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.setAttribute(
      'download',
      `escrow-accounts-${nbfcId}-${new Date().toISOString()}.csv`
    );

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Card className="p-6 bg-gradient-to-br from-white to-slate-50/50 rounded-2xl shadow-lg border border-slate-200">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-purple-100 rounded-lg">
            <Building2 className="h-5 w-5 text-purple-600" />
          </div>
          <div>
            <h3 className="text-slate-900">Escrow Account Utility</h3>
            <p className="text-sm text-slate-600">Bank of Maharashtra • Real-time Monitoring</p>
          </div>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger>
                <Info className="h-4 w-4 text-slate-400" />
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-sm">Monitor escrow account balances and status</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRefresh}
            disabled={isLoading}
            className="hover:bg-purple-50"
          >
            <RefreshCw
              className={`h-4 w-4 mr-2 ${isLoading ? "animate-spin" : ""}`}
            />
            {isLoading ? "Refreshing..." : "Refresh"}
          </Button>

          <Button variant="ghost" size="sm" onClick={handleExport} className="hover:bg-purple-50">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Escrow Account Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {escrowAccounts.map((account, index) => (
          <div
            key={index}
            className="bg-white rounded-xl p-6 border-2 border-slate-200 hover:border-slate-300 transition-all shadow-md hover:shadow-xl"
          >
            {/* Account Type Header with Gradient */}
            <div className={`bg-gradient-to-r ${account.gradient} rounded-lg p-4 mb-4 text-white`}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                    <CreditCard className="h-6 w-6" />
                  </div>
                  <div>
                    <h4 className="font-semibold">{account.type}</h4>
                    <p className="text-sm text-white/80">Bank of Maharashtra</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 bg-white/20 px-3 py-1.5 rounded-full backdrop-blur-sm">
                  <CheckCircle2 className="h-4 w-4" />
                  <span className="text-sm">Active</span>
                </div>
              </div>

              {/* Balance Display */}
              <div className="bg-white/10 rounded-lg p-3 backdrop-blur-sm">
                <p className="text-sm text-white/80 mb-1">Current Balance</p>
                <p className="text-2xl font-bold">{formatCurrency(account.balance)}</p>
              </div>
            </div>

            {/* Account Selection */}
            <div className="mb-4">
              <label className="text-sm text-slate-600 mb-2 block">Select Account</label>
              <Select value={account.selectedAccount ?? undefined} onValueChange={account.setSelectedAccount}>
                <SelectTrigger className="w-full bg-slate-50 border-slate-300">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {account.accounts.map((acc: any) => (
                    <SelectItem key={acc.id} value={acc.id.toString()}>
                      <div className="flex items-center justify-between w-full gap-4">
                        <span className="font-mono">
                          {maskAccount(acc.escrow_account_number)}
                        </span>
                        <span className="text-xs text-slate-500">
                          {formatCurrency(Number(acc.actual_balance))}
                        </span>
                        {/* Row 2: Created / Last Updated */}
                        <span className="text-[11px] text-slate-400">
                          Last Updated: {acc.created_at ? formatDate(new Date(acc.created_at)) : '—'}
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>

              </Select>
            </div>

            {/* Account Number Display */}
            <div className="mb-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-600 mb-1">Account Number</p>
                  <p className="text-lg font-mono text-slate-900">{account.accountNumber}</p>
                </div>
                <div className={`p-2 ${account.iconBg} rounded-lg`}>
                  <Building2 className={`h-5 w-5 ${account.iconColor}`} />
                </div>
              </div>
            </div>

            {/* Last Updated */}
            <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
              <p className="text-xs text-slate-500">
                Last Updated: {account.created_at ? formatDate(account.created_at) : '—'}
              </p>
              <div className="flex items-center gap-1 text-xs text-teal-600">
                <div className="w-2 h-2 bg-teal-500 rounded-full animate-pulse"></div>
                <span>Live</span>
              </div>
            </div>
          </div>
        ))}
      </div>

    </Card>
  );
}
