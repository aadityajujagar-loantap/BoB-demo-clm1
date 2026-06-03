import { useState } from 'react';
// import { OverviewSection } from './OverviewSection';
import { AuthenticationSection } from './AuthenticationSection';
// import { MasterAPIsMain } from './MasterAPIsMain';
import { APIsMain } from './APIsMain';
import { OverviewSection } from './OverviewSection';
import MasterAPIsMain from './MasterAPISection';
// import { MasterAPIsMain } from './MasterAPIsMain';

const mainTabs = [
  { id: 'overview', label: 'Overview' },
  { id: 'authentication', label: 'Authentication & Security' },
  { id: 'master-apis', label: 'Master Data' },
  { id: 'apis', label: 'APIs' },
];

export function MainContent() {
  const [activeTab, setActiveTab] = useState('overview');

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return <OverviewSection />;
      case 'authentication':
        return <AuthenticationSection />;
      case 'master-apis':
        return <MasterAPIsMain />;
      case 'apis':
        return <APIsMain />;
      default:
        return <OverviewSection />;
    }
  };

  return (
    <div className="space-y-2 p-2">
      {/* Main Navigation Tabs */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        <div className="border-b border-gray-200 px-6">
          <div className="flex gap-8">
            {mainTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`pb-4 pt-4 border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      {renderContent()}
    </div>
  );
}
