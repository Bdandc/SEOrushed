import React, { useState } from 'react';
import { Search, TrendingUp, Users, Link as LinkIcon, Award, ChevronRight, AlertCircle, Globe, Download } from 'lucide-react';
import { Card, Button, Input, Badge, cn, useToast } from './UI';
import { geminiService } from '../services/geminiService';
import { DomainAnalysis } from '../types';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { motion } from 'motion/react';

export function DomainOverview({ initialQuery }: { initialQuery?: string }) {
  const [domain, setDomain] = useState(initialQuery || '');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<DomainAnalysis | null>(null);
  const [sources, setSources] = useState<any[]>([]);
  const { addToast } = useToast();

  React.useEffect(() => {
    if (initialQuery) {
      performSearch(initialQuery);
    }
  }, [initialQuery]);

  const performSearch = async (targetDomain: string) => {
    setDomain(targetDomain);
    setLoading(true);
    try {
      const result = await geminiService.analyzeDomain(targetDomain);
      setData(result.data);
      setSources(result.sources);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!domain) return;
    performSearch(domain);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4">
        <h1 className="text-3xl font-bold text-slate-900">Domain Overview</h1>
        <p className="text-slate-500">Get a comprehensive analysis of any website's organic traffic, keywords, and backlinks.</p>
        
        <form onSubmit={handleSearch} className="flex gap-2 max-w-2xl">
          <Input 
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            placeholder="Enter domain (e.g. apple.com)" 
            className="h-12 text-lg"
          />
          <Button type="submit" className="h-12 px-8 whitespace-nowrap shrink-0" disabled={loading}>
            {loading ? 'Analyzing...' : 'Search'}
          </Button>
        </form>
      </div>

      {data && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Authority Score</p>
                  <h3 className="text-3xl font-bold mt-1">{data.domainAuthority}</h3>
                </div>
                <div className="p-2 bg-brand-50 text-brand-600 rounded-lg">
                  <Award size={24} />
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2 text-xs">
                <Badge variant="success">High</Badge>
                <span className="text-slate-400">Top 5% of sites</span>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Organic Traffic</p>
                  <h3 className="text-3xl font-bold mt-1">{(data.estimatedMonthlyTraffic ? (data.estimatedMonthlyTraffic / 1000000).toFixed(1) : '0')}M</h3>
                </div>
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                  <Users size={24} />
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2 text-xs">
                <span className="text-emerald-600 font-medium flex items-center gap-0.5">
                  <TrendingUp size={12} /> +12.5%
                </span>
                <span className="text-slate-400">vs last month</span>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Organic Keywords</p>
                  <h3 className="text-3xl font-bold mt-1">{(data.organicKeywordsCount ? (data.organicKeywordsCount / 1000).toFixed(1) : '0')}K</h3>
                </div>
                <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
                  <Search size={24} />
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2 text-xs">
                <span className="text-slate-400">Global ranking</span>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Backlinks</p>
                  <h3 className="text-3xl font-bold mt-1">{(data.backlinkCount ? (data.backlinkCount / 1000).toFixed(1) : '0')}K</h3>
                </div>
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                  <LinkIcon size={24} />
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2 text-xs">
                <span className="text-slate-400">Referring domains</span>
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Top Keywords Table */}
            <Card className="lg:col-span-2">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <h3 className="font-bold text-slate-800">Top Organic Keywords</h3>
                <Button variant="ghost" className="text-xs">View all</Button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                      <th className="px-6 py-3 font-semibold">Keyword</th>
                      <th className="px-6 py-3 font-semibold">Pos.</th>
                      <th className="px-6 py-3 font-semibold">Volume</th>
                      <th className="px-6 py-3 font-semibold">Diff.</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(data.topOrganicKeywords || []).map((kw, i) => (
                      <tr key={i} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 text-sm font-medium text-slate-900">{kw.keyword}</td>
                        <td className="px-6 py-4 text-sm text-slate-600">
                          <span className={cn(
                            "px-2 py-0.5 rounded text-xs font-bold",
                            kw.position <= 3 ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"
                          )}>
                            {kw.position}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600">{kw.volume.toLocaleString()}</td>
                        <td className="px-6 py-4 text-sm">
                          <div className="flex items-center gap-2">
                            <div className="w-12 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                              <div 
                                className={cn(
                                  "h-full rounded-full",
                                  kw.difficulty > 70 ? "bg-rose-500" : kw.difficulty > 40 ? "bg-amber-500" : "bg-emerald-500"
                                )}
                                style={{ width: `${kw.difficulty}%` }}
                              />
                            </div>
                            <span className="text-xs text-slate-500">{kw.difficulty}%</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Insights & Competitors */}
            <div className="space-y-8">
              <Card className="p-6">
                <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <TrendingUp size={18} className="text-brand-600" />
                  AI Insights
                </h3>
                <ul className="space-y-4">
                  {(data.topInsights || []).map((insight, i) => (
                    <li key={i} className="flex gap-3 text-sm text-slate-600">
                      <div className="mt-1 shrink-0 w-1.5 h-1.5 rounded-full bg-brand-500" />
                      {insight}
                    </li>
                  ))}
                </ul>
              </Card>

              <Card className="p-6">
                <h3 className="font-bold text-slate-800 mb-4">Main Competitors</h3>
                <div className="space-y-3">
                  {(data.mainCompetitors || []).map((comp, i) => (
                    <div 
                      key={i} 
                      onClick={() => performSearch(comp)}
                      className="flex items-center justify-between p-3 rounded-lg border border-slate-100 hover:border-brand-200 hover:bg-brand-50 transition-all cursor-pointer group"
                    >
                      <span className="text-sm font-medium text-slate-700">{comp}</span>
                      <ChevronRight size={16} className="text-slate-300 group-hover:text-brand-500" />
                    </div>
                  ))}
                </div>
              </Card>

              {sources.length > 0 && (
                <Card className="p-6">
                  <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <LinkIcon size={18} className="text-brand-600" />
                    Sources
                  </h3>
                  <div className="space-y-2">
                    {sources.map((source, i) => (
                      <a 
                        key={i} 
                        href={source.uri} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="block text-xs text-brand-600 hover:underline truncate"
                      >
                        {source.title || source.uri}
                      </a>
                    ))}
                  </div>
                </Card>
              )}
            </div>
          </div>
        </motion.div>
      )}

      {!data && !loading && (
        <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
          <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
            <Globe size={40} />
          </div>
          <div className="max-w-md">
            <h3 className="text-xl font-bold text-slate-800">No domain analyzed yet</h3>
            <p className="text-slate-500 mt-2">Enter a website URL above to see its traffic, keywords, and competitive landscape.</p>
          </div>
        </div>
      )}
    </div>
  );
}
