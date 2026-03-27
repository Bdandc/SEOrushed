import React, { useState } from 'react';
import { BarChart3, TrendingUp, TrendingDown, Minus, Search, Globe, Filter, Download } from 'lucide-react';
import { Card, Button, Input, Badge, cn, useToast } from './UI';
import { geminiService } from '../services/geminiService';
import { PositionTracking as PositionTrackingType } from '../types';
import { motion } from 'motion/react';

export function PositionTracking() {
  const [domain, setDomain] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<PositionTrackingType | null>(null);
  const [sources, setSources] = useState<any[]>([]);
  const { addToast } = useToast();

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!domain) return;
    
    setLoading(true);
    try {
      const result = await geminiService.trackPosition(domain);
      setData(result.data);
      setSources(result.sources);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4">
        <h1 className="text-3xl font-bold text-slate-900">Position Tracking</h1>
        <p className="text-slate-500">Monitor your keyword rankings daily and track your visibility against competitors.</p>
        
        <form onSubmit={handleSearch} className="flex gap-2 max-w-2xl">
          <Input 
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            placeholder="Enter domain to track (e.g. nike.com)" 
            className="h-12 text-lg"
          />
          <Button type="submit" className="h-12 px-8 whitespace-nowrap shrink-0 min-w-max" disabled={loading}>
            {loading ? 'Tracking...' : 'Track Positions'}
          </Button>
        </form>
      </div>

      {data && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          {/* Summary Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="p-6">
              <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Visibility Score</p>
              <div className="flex items-baseline gap-2 mt-1">
                <h3 className="text-3xl font-bold">{data.visibilityScore}%</h3>
                <span className="text-emerald-600 text-sm font-bold flex items-center gap-0.5">
                  <TrendingUp size={14} /> +0.5%
                </span>
              </div>
              <div className="mt-4 h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-brand-500" style={{ width: `${data.visibilityScore}%` }} />
              </div>
            </Card>

            <Card className="p-6">
              <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Average Position</p>
              <div className="flex items-baseline gap-2 mt-1">
                <h3 className="text-3xl font-bold">{data.averagePosition}</h3>
                <span className="text-emerald-600 text-sm font-bold flex items-center gap-0.5">
                  <TrendingUp size={14} /> -1.2
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-4">Across all tracked keywords</p>
            </Card>

            <Card className="p-6">
              <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Estimated Traffic</p>
              <div className="flex items-baseline gap-2 mt-1">
                <h3 className="text-3xl font-bold">{(data.estimatedTraffic || 0).toLocaleString()}</h3>
                <span className="text-slate-400 text-sm">/mo</span>
              </div>
              <p className="text-xs text-slate-400 mt-4">Calculated from rankings and volume</p>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <Card className="lg:col-span-3">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <h3 className="font-bold text-slate-800">Keyword Rankings</h3>
                <div className="flex gap-2">
                  <Button variant="ghost" className="h-9 gap-2 text-xs" onClick={() => addToast('Filter options coming soon!', 'info')}>
                    <Filter size={14} /> Filter
                  </Button>
                  <Button variant="ghost" className="h-9 gap-2 text-xs" onClick={() => addToast('Exporting ranking report...', 'success')}>
                    <Download size={14} /> Export
                  </Button>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50/50 border-b border-slate-100">
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Keyword</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Pos</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Change</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Volume</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">URL</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(data.keywordRankings || []).map((kw, i) => (
                      <tr key={i} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 text-sm font-medium text-slate-900">{kw.keyword}</td>
                        <td className="px-6 py-4 text-center">
                          <Badge variant={kw.position <= 3 ? 'success' : kw.position <= 10 ? 'warning' : 'neutral'}>
                            {kw.position}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 text-center">
                          {kw.change > 0 ? (
                            <span className="text-emerald-600 text-xs font-bold flex items-center justify-center gap-0.5">
                              <TrendingUp size={12} /> {kw.change}
                            </span>
                          ) : kw.change < 0 ? (
                            <span className="text-rose-600 text-xs font-bold flex items-center justify-center gap-0.5">
                              <TrendingDown size={12} /> {Math.abs(kw.change)}
                            </span>
                          ) : (
                            <span className="text-slate-400 flex items-center justify-center">
                              <Minus size={12} />
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600 text-right">{(kw.volume || 0).toLocaleString()}</td>
                        <td className="px-6 py-4 text-right">
                          <button className="text-brand-600 hover:underline text-xs truncate max-w-[150px]">
                            {kw.url.replace('https://', '')}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            <div className="space-y-6">
              <Card className="p-6">
                <h3 className="font-bold text-slate-800 mb-6">Ranking Distribution</h3>
                <div className="space-y-4">
                  {[
                    { label: 'Top 3', count: data.rankingDistribution?.top3, color: 'bg-emerald-500' },
                    { label: 'Top 10', count: data.rankingDistribution?.top10, color: 'bg-emerald-400' },
                    { label: 'Top 20', count: data.rankingDistribution?.top20, color: 'bg-amber-400' },
                    { label: 'Top 100', count: data.rankingDistribution?.top100, color: 'bg-slate-300' },
                  ].map((item, i) => (
                    <div key={i} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-slate-600">{item.label}</span>
                        <span className="font-bold text-slate-800">{item.count}</span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className={cn("h-full", item.color)} 
                          style={{ width: `${(item.count || 0) / (data.rankingDistribution?.top100 || 1) * 100}%` }} 
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="p-6">
                <h3 className="font-bold text-slate-800 mb-6">Competitors</h3>
                <div className="space-y-4">
                  {(data.competitors || []).map((comp, i) => (
                    <div key={i} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded bg-slate-100 flex items-center justify-center text-slate-400">
                          <Globe size={12} />
                        </div>
                        <span className="text-sm font-medium text-slate-700">{comp.domain}</span>
                      </div>
                      <span className="text-xs font-bold text-slate-500">{comp.visibility}%</span>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </div>
        </motion.div>
      )}

      {!data && !loading && (
        <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
          <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
            <BarChart3 size={40} />
          </div>
          <div className="max-w-md">
            <h3 className="text-xl font-bold text-slate-800">No domain tracked</h3>
            <p className="text-slate-500 mt-2">Enter your domain to start monitoring keyword rankings and visibility trends.</p>
          </div>
        </div>
      )}
    </div>
  );
}
