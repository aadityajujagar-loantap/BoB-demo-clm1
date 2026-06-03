// Mock Data for Co-Lending Dashboard

export interface NBFC {
  id: string;
  name: string;
}

export const nbfcList: NBFC[] = [
  { id: 'nbfc-1', name: 'NBFC One Financial Services' },
  { id: 'nbfc-2', name: 'Capital Trust NBFC' },
  { id: 'nbfc-3', name: 'Premier Finance Corp' },
  { id: 'nbfc-4', name: 'Lakshmi Financial Services' },
  { id: 'nbfc-5', name: 'Unified Credit Limited' },
];

export interface ApplicationMetrics {
  received: number;
  inProgress: number;
  pending: number;
  rejected: number;
  approved: number;
  receivedChange: number;
  inProgressChange: number;
  pendingChange: number;
  rejectedChange: number;
  approvedChange: number;
}

export interface FunnelData {
  stage: string;
  value: number;
  percentage: number;
}

export interface AccountPortfolio {
  activeAccounts: number;
  closedAccounts: number;
  npaAccounts: number;
  activeAmount: number;
  closedAmount: number;
  npaAmount: number;
}

export interface OutstandingData {
  month: string;
  amount: number;
  accounts: number;
}

export interface EscrowAccount {
  type: 'disbursement' | 'collection';
  balance: number;
  lastSync: string;
  status: 'healthy' | 'low';
}

export interface CollectionData {
  month: string;
  successfulAccounts: number;
  successfulAmount: number;
  rejectedAccounts: number;
  rejectedAmount: number;
}

export interface ServiceFeeData {
  month: string;
  accounts: number;
  amount: number;
}

export interface DetailedTableRow {
  id: string;
  nbfcName: string;
  metricType: string;
  accountCount: number;
  amount: number;
  month: string;
  status: string;
}

export const getMockApplicationMetrics = (nbfcId: string): ApplicationMetrics => {
  const baseData: { [key: string]: ApplicationMetrics } = {
    'nbfc-1': {
      received: 1245,
      inProgress: 342,
      pending: 178,
      rejected: 156,
      approved: 569,
      receivedChange: 12.5,
      inProgressChange: -5.2,
      pendingChange: 8.3,
      rejectedChange: -15.4,
      approvedChange: 22.1,
    },
    'nbfc-2': {
      received: 987,
      inProgress: 234,
      pending: 123,
      rejected: 98,
      approved: 532,
      receivedChange: 8.7,
      inProgressChange: 3.4,
      pendingChange: -2.1,
      rejectedChange: -8.9,
      approvedChange: 18.5,
    },
    'nbfc-3': {
      received: 1567,
      inProgress: 456,
      pending: 234,
      rejected: 189,
      approved: 688,
      receivedChange: 15.3,
      inProgressChange: -2.8,
      pendingChange: 12.4,
      rejectedChange: -12.7,
      approvedChange: 25.6,
    },
    'nbfc-4': {
      received: 756,
      inProgress: 189,
      pending: 98,
      rejected: 76,
      approved: 393,
      receivedChange: 6.2,
      inProgressChange: 1.5,
      pendingChange: -4.3,
      rejectedChange: -18.2,
      approvedChange: 14.8,
    },
    'nbfc-5': {
      received: 2134,
      inProgress: 567,
      pending: 289,
      rejected: 234,
      approved: 1044,
      receivedChange: 18.9,
      inProgressChange: -7.5,
      pendingChange: 6.8,
      rejectedChange: -22.3,
      approvedChange: 31.2,
    },
  };

  return baseData[nbfcId] || baseData['nbfc-1'];
};

export const getMockFunnelData = (nbfcId: string): FunnelData[] => {
  const metrics = getMockApplicationMetrics(nbfcId);
  const total = metrics.received;

  return [
    { stage: 'Received', value: metrics.received, percentage: 100 },
    { stage: 'Pending', value: metrics.pending, percentage: (metrics.pending / total) * 100 },
    { stage: 'Approved', value: metrics.approved, percentage: (metrics.approved / total) * 100 },
    { stage: 'Rejected', value: metrics.inProgress, percentage: (metrics.inProgress / total) * 100 },

  ];
};

export const getMockAccountPortfolio = (nbfcId: string): AccountPortfolio => {
  const portfolios: { [key: string]: AccountPortfolio } = {
    'nbfc-1': {
      activeAccounts: 1234,
      closedAccounts: 456,
      npaAccounts: 89,
      activeAmount: 45000000,
      closedAmount: 12000000,
      npaAmount: 3400000,
    },
    'nbfc-2': {
      activeAccounts: 987,
      closedAccounts: 345,
      npaAccounts: 67,
      activeAmount: 38000000,
      closedAmount: 9800000,
      npaAmount: 2100000,
    },
    'nbfc-3': {
      activeAccounts: 1567,
      closedAccounts: 589,
      npaAccounts: 123,
      activeAmount: 56000000,
      closedAmount: 15000000,
      npaAmount: 4500000,
    },
    'nbfc-4': {
      activeAccounts: 678,
      closedAccounts: 234,
      npaAccounts: 45,
      activeAmount: 28000000,
      closedAmount: 7500000,
      npaAmount: 1800000,
    },
    'nbfc-5': {
      activeAccounts: 2345,
      closedAccounts: 876,
      npaAccounts: 156,
      activeAmount: 78000000,
      closedAmount: 21000000,
      npaAmount: 5600000,
    },
  };

  return portfolios[nbfcId] || portfolios['nbfc-1'];
};

export const getMockOutstandingData = (nbfcId: string): OutstandingData[] => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const baseAmount = nbfcId === 'nbfc-5' ? 50000000 : nbfcId === 'nbfc-3' ? 45000000 : 35000000;
  
  return months.map((month, index) => ({
    month,
    amount: baseAmount + Math.random() * 10000000 - 5000000,
    accounts: 800 + Math.floor(Math.random() * 400),
  }));
};

export const getMockEscrowAccounts = (nbfcId: string): EscrowAccount[] => {
  return [
    {
      type: 'disbursement',
      balance: 15000000 + Math.random() * 5000000,
      lastSync: new Date(Date.now() - Math.random() * 3600000).toISOString(),
      status: 'healthy',
    },
    {
      type: 'collection',
      balance: 8000000 + Math.random() * 3000000,
      lastSync: new Date(Date.now() - Math.random() * 3600000).toISOString(),
      status: 'healthy',
    },
  ];
};

export const getMockCollectionData = (nbfcId: string): CollectionData[] => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  
  return months.map(month => ({
    month,
    successfulAccounts: 400 + Math.floor(Math.random() * 300),
    successfulAmount: 5000000 + Math.random() * 3000000,
    rejectedAccounts: 20 + Math.floor(Math.random() * 40),
    rejectedAmount: 200000 + Math.random() * 300000,
  }));
};

export const getMockServiceFeeData = (nbfcId: string): ServiceFeeData[] => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  
  return months.map(month => ({
    month,
    accounts: 300 + Math.floor(Math.random() * 200),
    amount: 150000 + Math.random() * 100000,
  }));
};

export const getMockDetailedTableData = (nbfcId: string): DetailedTableRow[] => {
  const nbfc = nbfcList.find(n => n.id === nbfcId);
  const metricTypes = ['Application', 'Disbursement', 'Collection', 'Service Fee'];
  const statuses = ['Completed', 'In Progress', 'Pending', 'Failed'];
  const months = ['Jan 2026', 'Feb 2026', 'Mar 2026', 'Apr 2026', 'May 2026', 'Jun 2026'];

  const data: DetailedTableRow[] = [];
  
  for (let i = 0; i < 50; i++) {
    data.push({
      id: `row-${i}`,
      nbfcName: nbfc?.name || 'Unknown NBFC',
      metricType: metricTypes[Math.floor(Math.random() * metricTypes.length)],
      accountCount: Math.floor(Math.random() * 500) + 50,
      amount: Math.floor(Math.random() * 5000000) + 500000,
      month: months[Math.floor(Math.random() * months.length)],
      status: statuses[Math.floor(Math.random() * statuses.length)],
    });
  }

  return data;
};
