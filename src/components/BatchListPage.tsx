import PoolBatchListTable from "./ui/PoolBatchListTable";

export default function BatchListPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#E9F7FF] via-[#B8E6FF] to-[#007BC3]/30 p-3">
      <div className="max-w-7xl mx-auto">
        <PoolBatchListTable />
      </div>
    </div>
  );
}
