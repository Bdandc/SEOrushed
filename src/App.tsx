import React, { useState } from 'react';
import { Sidebar, Header } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { DomainOverview } from './components/DomainOverview';
import { KeywordResearch } from './components/KeywordResearch';
import { SiteAudit } from './components/SiteAudit';
import { BacklinkAnalytics } from './components/BacklinkAnalytics';
import { PositionTracking } from './components/PositionTracking';
import { AEOVisibility } from './components/AEOVisibility';
import { GEOVisibility } from './components/GEOVisibility';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');

  const handleGlobalSearch = (query: string) => {
    setSearchQuery(query);
    if (query.includes('.') || query.includes('://')) {
      setActiveTab('domain');
    } else {
      setActiveTab('keyword');
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard 
          onNavigate={(tab) => {
            setActiveTab(tab);
            setSearchQuery('');
          }} 
          onSearch={handleGlobalSearch}
        />;
      case 'domain':
        return <DomainOverview initialQuery={searchQuery} />;
      case 'keyword':
        return <KeywordResearch initialQuery={searchQuery} />;
      case 'backlinks':
        return <BacklinkAnalytics />;
      case 'audit':
        return <SiteAudit />;
      case 'tracking':
        return <PositionTracking />;
      case 'aeo':
        return <AEOVisibility />;
      case 'geo':
        return <GEOVisibility />;
      default:
        return <Dashboard onNavigate={setActiveTab} />;
    }
  };

  const getTitle = () => {
    switch (activeTab) {
      case 'dashboard': return 'Dashboard';
      case 'domain': return 'Domain Overview';
      case 'keyword': return 'Keyword Research';
      case 'backlinks': return 'Backlink Analytics';
      case 'audit': return 'Site Audit';
      case 'tracking': return 'Position Tracking';
      case 'aeo': return 'AEO Visibility';
      case 'geo': return 'GEO Visibility';
      default: return 'SEOIntel';
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F8F9FA]">
      <Sidebar activeTab={activeTab} setActiveTab={(tab) => {
        setActiveTab(tab);
        setSearchQuery('');
      }} />
      
      <div className="flex-1 flex flex-col min-w-0">
        <Header title={getTitle()} onSearch={handleGlobalSearch} />
        
        <main className="flex-1 p-8 overflow-y-auto">
          <div className="max-w-7xl mx-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
              >
                {renderContent()}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
}
