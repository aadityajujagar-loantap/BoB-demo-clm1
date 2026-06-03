import { useGetMastersByTypeQuery } from '@/redux/features/nbfc/nbfcApi';
import { Database, Download } from 'lucide-react';
import { useMemo, useState } from 'react';
// import { useGetMastersByTypeQuery } from '@/redux/features/masters/mastersApi';

const MASTER_TYPES = [
  { id: 'STATE', name: 'State Code Master' },
  { id: 'CITY', name: 'City Code Master' },
  { id: 'COUNTRY', name: 'Country Code Master' },
  { id: 'OCCUPATION', name: 'Occupation Master' },
  { id: 'CUSTOMER_SEGMENT', name: 'Customer Segment Master' },
];

export default function MasterAPIsMain() {
  const [selectedType, setSelectedType] = useState<string>('');

  const {
    data: rows = [],
    isLoading,
    isError,
  } = useGetMastersByTypeQuery(selectedType, {
    skip: !selectedType,
  });

  /* ---------------- Dynamic Columns ---------------- */
  const columns = useMemo(() => {
    if (!rows.length) return [];

    const base = ['code', 'name', 'is_active'];
    const extra = Object.keys(rows[0]?.extra_data || {});
    return [...base, ...extra];
  }, [rows]);

  /* ---------------- CSV Download ---------------- */
  const downloadCSV = () => {
    if (!rows.length) return;

    const csv = [
      columns.join(','),
      ...rows.map((row: any) =>
        columns
          .map((col) =>
            col in row
              ? row[col]
              : row.extra_data?.[col] ?? ''
          )
          .join(',')
      ),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedType}_MASTER.csv`;
    a.click();
  };

  return (
    <div className="space-y-2">

      {/* ================= Header ================= */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
            <Database className="w-5 h-5 text-blue-600" />
          </div>
          <h1 className="text-xl font-semibold text-gray-900">
            Master APIs
          </h1>
        </div>
        <p className="text-gray-600">
          Select a master type to view and download master data
        </p>
      </div>

      {/* ================= Dropdown ================= */}
      <div className="bg-white rounded-lg border p-6 shadow-sm">
        <label className="block text-sm font-semibold mb-2">
          Select Master
        </label>

        <select
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value)}
          className="w-full max-w-md border rounded-lg px-4 py-2"
        >
          <option value="">-- Select Master --</option>
          {MASTER_TYPES.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
      </div>

      {/* ================= Endpoint ================= */}
      {selectedType && (
        <div className="bg-white rounded-lg border p-6 shadow-sm">
          <h3 className="font-semibold mb-2">Endpoint</h3>
          <code className="block bg-gray-50 border rounded px-4 py-2 text-sm">
            GET /api/v1/masters/{selectedType}
          </code>
        </div>
      )}

      {/* ================= States ================= */}
      {isLoading && (
        <div className="text-gray-600">Loading data...</div>
      )}

      {isError && (
        <div className="text-red-600">Failed to load master data</div>
      )}

      {!isLoading && selectedType && rows.length === 0 && (
        <div className="bg-yellow-50 border border-yellow-200 p-6 rounded">
          No data found for this master
        </div>
      )}

      {/* ================= Table ================= */}
      {rows.length > 0 && (
        <div className="bg-white rounded-lg border shadow-sm overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                {columns.map((col) => (
                  <th
                    key={col}
                    className="text-left px-4 py-3 text-sm text-gray-600"
                  >
                    {col.replace('_', ' ').toUpperCase()}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {rows.map((row: any) => (
                <tr key={row.id} className="border-b hover:bg-gray-50">
                  {columns.map((col) => (
                    <td key={col} className="px-4 py-2 text-sm">
                      {col in row
                        ? String(row[col])
                        : String(row.extra_data?.[col] ?? '-')}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ================= Actions ================= */}
      {rows.length > 0 && (
        <div className="bg-white rounded-lg border p-6 shadow-sm">
          <button
            onClick={downloadCSV}
            className="flex items-center gap-2 px-4 py-2 border rounded-lg hover:bg-gray-50"
          >
            <Download className="w-4 h-4" />
            Download CSV
          </button>
        </div>
      )}
    </div>
  );
}
