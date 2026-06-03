import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { ApplicationFunnel } from './ApplicationFunnel';
import { AccountStatusOverview } from './AccountStatusOverview';
import { OutstandingAmountSection } from './OutstandingAmountSection';
import { EscrowAccountUtility } from './EscrowAccountUtility';
import { SuccessfulCollections } from './SuccessfulCollections';
import { ServiceFeeSection } from './ServiceFeeSection';
import {
  useGetDisbursementSummaryQuery, useGetLoanSummaryQuery,
  useGetCollectionSummaryQuery,
  useGetServiceFeeSummaryQuery,
} from '@/redux/features/dashboard/dashboard.api';
import { useLazyGetLast4DaysSummaryQuery } from '@/redux/features/disbursement/disbursementApi';
import { useSelector } from 'react-redux';
import { getSelectedNbfcId } from '@/redux/features/nbfc/nbfcSlice';
import { generateDashboardPDF } from '@/utils/dashboardExport';

export default function Dashboard() {
  // Read the selected NBFC ID from Redux — this is set by the Header dropdown.
  // Passing it as the query argument means RTK Query treats each NBFC as a
  // separate cache entry and fires a fresh API call whenever the selection changes.
  const selectedNbfcId = useSelector(getSelectedNbfcId);
  const nbfcKey = String(selectedNbfcId ?? '');

  const { data: disbursementData } = useGetDisbursementSummaryQuery(nbfcKey, { skip: !selectedNbfcId });
  const { data: loanData } = useGetLoanSummaryQuery(nbfcKey, { skip: !selectedNbfcId });
  const { data: collectionData } = useGetCollectionSummaryQuery(nbfcKey, { skip: !selectedNbfcId });
  const { data: serviceFeeData } = useGetServiceFeeSummaryQuery(nbfcKey, { skip: !selectedNbfcId });
  const [triggerLast4DaysQuery] = useLazyGetLast4DaysSummaryQuery();


  // Date range state
  const today = new Date();
  const twelveMonthsAgo = new Date(today.getFullYear(), today.getMonth() - 12, today.getDate());

  const [dateRange] = useState<{ from: Date; to: Date }>({
    from: twelveMonthsAgo,
    to: today,
  });
  const [lastRefreshed] = useState(new Date());

  // Helper function to format date
  const formatDate = (date: Date, formatStr: string) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = months[date.getMonth()];
    const day = date.getDate().toString().padStart(2, '0');
    const year = date.getFullYear();

    if (formatStr === 'MMM dd, yyyy') {
      return `${month} ${day}, ${year}`;
    } else if (formatStr === 'yyyy-MM-dd') {
      return `${year}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${day}`;
    } else if (formatStr === 'PPpp') {
      const hours = date.getHours().toString().padStart(2, '0');
      const minutes = date.getMinutes().toString().padStart(2, '0');
      return `${month} ${day}, ${year} at ${hours}:${minutes}`;
    }
    return date.toLocaleDateString();
  };


  return (
    <div className="min-h-screen bg-#c3eeff-100 from-slate-100 via-blue-50 to-indigo-50">
      {/* Sticky Top Bar */}


      {/* Main Dashboard Content */}
      <div className="max-w-auto mx-auto px-2 py-2">
        <div className="space-y-6">
          {/* Row 1: Application Funnel */}
          <ApplicationFunnel 
            nbfcId={nbfcKey} 
            dateRange={dateRange} 
            data={disbursementData?.data} 
            onExport={async () => {
              let historicalData = [];
              let backendNbfcName = "";
              try {
                const response = await triggerLast4DaysQuery().unwrap();
                // Safely extract the data regardless of whether RTK query unpacked the `{ "data": ... }` envelope
                const dataLayer = response?.data || response;
                historicalData = dataLayer?.last4Days || [];
                backendNbfcName = dataLayer?.nbfc_name || "";
              } catch (error) {
                console.error("Failed to fetch fresh PDF data:", error);
              }

              generateDashboardPDF({
                nbfcName: backendNbfcName,
                disbursementData: disbursementData?.data,
                loanData: loanData?.data,
                collectionData: collectionData?.data,
                reportingDate: new Date().toISOString(),
                historicalData: historicalData
              });
            }}
          />

          {/* Row 2: Account Status Overview & Outstanding Amount */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
            <AccountStatusOverview nbfcId={nbfcKey} dateRange={dateRange} data={loanData?.data} />
            <OutstandingAmountSection nbfcId={nbfcKey} dateRange={dateRange} data={loanData?.data} />
          </div>

          {/* Row 3: Escrow Account Utility */}
          <EscrowAccountUtility nbfcId={nbfcKey} />

          {/* Row 4: Successful Collections */}
          <SuccessfulCollections nbfcId={nbfcKey} dateRange={dateRange} data={collectionData?.data} />

          {/* Row 5: Service Fee */}
          <ServiceFeeSection nbfcId={nbfcKey} dateRange={dateRange} data={serviceFeeData?.data} />
        </div>

        {/* Footer Meta */}
        <div className="mt-3 pt-6 border-t border-slate-300 bg-white/50 backdrop-blur-sm rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between text-sm text-slate-600">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 bg-gradient-to-r from-teal-50 to-emerald-50 px-4 py-2 rounded-lg border border-teal-200">
                <RefreshCw className="h-4 w-4 text-teal-600" />
                <span className="text-slate-700">Last refreshed: <span className="font-medium text-slate-900">{formatDate(lastRefreshed, 'PPpp')}</span></span>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-slate-600">
                <span className="font-medium">Data Sources:</span>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-medium">CBS</span>
                  <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">LMS</span>
                  <span className="px-3 py-1 bg-teal-100 text-teal-700 rounded-full text-xs font-medium">Collection System</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}