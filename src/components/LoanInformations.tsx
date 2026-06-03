import { TrendingUp, TrendingDown, Clock, Calendar, Flag, IndianRupee } from 'lucide-react';
import { StatCard } from './StatCard';
import { Card } from './ui/card';

export function LoanInformations({ loanData }: { loanData: any }) {
  const d = loanData?.data || {};

  // --- BANK (80%) ---
  const b_disbursed = Number(d.bank_sanction_amount || 0);
  const b_overdue = Number(d.cbs_overdue || 0);
  const b_principal = Number(d.bank_principal_balance || 0);
  const b_interest = Number(d.bank_interest_balance || 0);
  const b_outstanding = b_principal + b_interest;
  const b_dpd = Number(d.cbs_dpd || 0);
  const b_upgrade = Number(d.cbs_upgrade_amt || 0);

  // --- NBFC (20%) ---
  const n_disbursed = Number(d.nbfc_sanction_amount || 0);
  const n_overdue = Number(d.nbfc_overdue || 0);
  const n_principal = Number(d.nbfc_principal_balance || 0);
  const n_interest = Number(d.nbfc_interest_balance || 0);
  const n_outstanding = n_principal + n_interest;
  const n_dpd = Number(d.nbfc_dpd || 0);
  const n_upgrade = Number(d.nbfc_upgrade_amt || 0);

  // --- BLENDED (Calculated sums for precision) ---
  const t_disbursed = (b_disbursed + n_disbursed).toFixed(2);
  const t_overdue = (b_overdue + n_overdue).toFixed(2);
  const t_outstanding = (b_outstanding + n_outstanding).toFixed(2);
  const t_upgrade = (b_upgrade + n_upgrade).toFixed(2);
  const t_dpd = d.total_dpd ?? Math.max(b_dpd, n_dpd);

  return (
    <div className="bg-white pt-6 rounded-b-lg mb-0 p-4">
      {/* Blended Section */}
      <div className="flex items-center gap-2">
        <h2 className="font-medium text-gray-900">Blended Loan Summary (100%)</h2>
      </div>

      <div className="mb-2">
        <Card className="p-4 bg-gray-50">
          <div className="grid grid-cols-6 gap-2">
            <StatCard
              icon={IndianRupee}
              iconBgColor="bg-blue-100"
              iconColor="text-blue-600"
              label="Disbursed"
              value={t_disbursed}
            />
            <StatCard
              icon={IndianRupee}
              iconBgColor="bg-red-100"
              iconColor="text-red-600"
              label="Overdue"
              value={t_overdue}
            />
            <StatCard
              icon={IndianRupee}
              iconBgColor="bg-orange-100"
              iconColor="text-orange-600"
              label="Outstanding"
              value={t_outstanding}
            />
            <StatCard
              icon={Calendar}
              iconBgColor="bg-green-100"
              iconColor="text-green-600"
              label="Irac"
              value={d.total_irac || "STD"}
            />
            <StatCard
              icon={Calendar}
              iconBgColor="bg-blue-100"
              iconColor="text-blue-600"
              label="DPD"
              value={t_dpd}
            />
            <StatCard
              icon={IndianRupee}
              iconBgColor="bg-blue-100"
              iconColor="text-blue-600"
              label="Upgrade Amt"
              value={t_upgrade}
            />
          </div>
        </Card>
      </div>

      {/* BANK (80%) Section */}
      <div className="flex items-center gap-2 ">
        <h2 className="font-medium text-gray-900">Bank Loan Summary (80%)</h2>
      </div>

      <div className="mb-2">
        <Card className="p-4 bg-gray-50">
          <div className="grid grid-cols-6 gap-2">
            <StatCard
              icon={IndianRupee}
              iconBgColor="bg-blue-100"
              iconColor="text-blue-600"
              label="Disbursed"
              value={b_disbursed.toFixed(2)}
            />
            <StatCard
              icon={IndianRupee}
              iconBgColor="bg-red-100"
              iconColor="text-red-600"
              label="Overdue"
              value={b_overdue.toFixed(2)}
            />
            <StatCard
              icon={IndianRupee}
              iconBgColor="bg-orange-100"
              iconColor="text-orange-600"
              label="Outstanding"
              value={b_outstanding.toFixed(2)}
            />
            <StatCard
              icon={Calendar}
              iconBgColor="bg-green-100"
              iconColor="text-green-600"
              label="Irac"
              value={d.cbs_irac || "STD"}
            />
            <StatCard
              icon={Calendar}
              iconBgColor="bg-blue-100"
              iconColor="text-blue-600"
              label="DPD"
              value={b_dpd}
            />
            <StatCard
              icon={IndianRupee}
              iconBgColor="bg-blue-100"
              iconColor="text-blue-600"
              label="Upgrade Amt"
              value={b_upgrade.toFixed(2)}
            />
          </div>
        </Card>
      </div>

      {/* NBFC (20%) Section */}
      <div className="flex items-center gap-2 ">
        <h2 className="font-medium text-gray-900">NBFC Loan Summary (20%)</h2>
      </div>

      <div className="mb-2">
        <Card className="p-4 bg-gray-50">
          <div className="grid grid-cols-6 gap-2">
            <StatCard
              icon={IndianRupee}
              iconBgColor="bg-blue-100"
              iconColor="text-blue-600"
              label="Disbursed"
              value={n_disbursed.toFixed(2)}
            />
            <StatCard
              icon={IndianRupee}
              iconBgColor="bg-red-100"
              iconColor="text-red-600"
              label="Overdue"
              value={n_overdue.toFixed(2)}
            />
            <StatCard
              icon={IndianRupee}
              iconBgColor="bg-orange-100"
              iconColor="text-orange-600"
              label="Outstanding"
              value={n_outstanding.toFixed(2)}
            />
            <StatCard
              icon={Calendar}
              iconBgColor="bg-green-100"
              iconColor="text-green-600"
              label="Irac"
              value={d.nbfc_irac || "STD"}
            />
            <StatCard
              icon={Calendar}
              iconBgColor="bg-blue-100"
              iconColor="text-blue-600"
              label="DPD"
              value={n_dpd}
            />
            <StatCard
              icon={IndianRupee}
              iconBgColor="bg-blue-100"
              iconColor="text-blue-600"
              label="Upgrade Amt"
              value={n_upgrade.toFixed(2)}
            />
          </div>
        </Card>
      </div>
    </div>
  );
}
