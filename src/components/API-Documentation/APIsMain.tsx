import { useState } from 'react';
import { APIDetailSection } from './APIDetailSection';

const apiTabs = [
  { id: 'lead-capture', label: 'Lead Capture API' },
  { id: 'document-collection', label: 'Document Collection API' },
  { id: 'cif-account', label: 'CIF & Account Creation API' },
];

export function APIsMain() {
  const [activeTab, setActiveTab] = useState('lead-capture');

  return (
    <div className="space-y-2">
      {/* Tabs */}
      <div className="border-b border-gray-200">
        <div className="flex gap-6">
          {apiTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-3 px-1 border-b-2 transition-colors ${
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

      {/* API Content */}
      <APIDetailSection apiId={activeTab} />
    </div>
  );
}
