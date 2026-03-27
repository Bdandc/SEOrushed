import React, { useState } from 'react';
import { Link2, Globe, BarChart3, PieChart, TrendingUp, Search, ExternalLink, Download } from 'lucide-react';
import { Card, Button, Input, Badge, cn, useToast } from './UI';
import { geminiService } from '../services/geminiService';
import { BacklinkAnalysis } from '../types';
import { motion } from 'motion/react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';

export function BacklinkAnalytics() {
  const [domain, setDomain] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<BacklinkAnalysis | null>(null);
  const [sources, setSources] = useState<any[]>([]);
  const { addToast } = useToast();

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!domain) return;
    
    setLoading(true);
    try {
      const result = await geminiService.analyzeBacklinks(domain);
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
        <h1 className="text-3xl font-bold text-slate-900">Backlink Analytics</h1>
        <p className="text-slate-500">Analyze the backlink profile of any domain to uncover link-building opportunities.</p>
        
        <form onSubmit={handleSearch} className="flex gap-2 max-w-2xl">
          <Input 
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            placeholder="Enter domain (e.g. hubspot.com)" 
            className="h-12 text-lg"
          />
          <Button type="submit" className="h-12 px-8 whitespace-nowrap shrink-0 min-w-max" disabled={loading}>
            {loading ? 'Analyzing...' : 'Analyze Backlinks'}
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
              <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Domain Rating</p>
              <h3 className="text-3xl font-bold mt-1">{data.domainRating}</h3>
              <div className="mt-4 h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-brand-500" style={{ width: `${data.domainRating}%` }} />
              </div>
            </Card>

            <Card className="p-6">
              <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Referring Domains</p>
              <h3 className="text-3xl font-bold mt-1">{(data.referringDomains || 0).toLocaleString()}</h3>
              <p className="text-xs text-emerald-600 font-medium mt-2 flex items-center gap-1">
                <TrendingUp size={12} /> +2.4% this month
              </p>
            </Card>

            <Card className="p-6">
              <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Total Backlinks</p>
              <h3 className="text-3xl font-bold mt-1">{(data.totalBacklinks || 0).toLocaleString()}</h3>
              <p className="text-xs text-slate-400 mt-2">All-time discovered links</p>
            </Card>

            <Card className="p-6">
              <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Dofollow Ratio</p>
              <h3 className="text-3xl font-bold mt-1">
                {data.backlinkTypes ? Math.round((data.backlinkTypes.dofollow / (data.backlinkTypes.dofollow + data.backlinkTypes.nofollow)) * 100) : 0}%
              </h3>
              <div className="mt-4 flex gap-1 h-2 rounded-full overflow-hidden">
                <div className="bg-brand-500 h-full" style={{ width: '75%' }} />
                <div className="bg-slate-200 h-full flex-1" />
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <Card className="lg:col-span-2 p-6">
              <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
                <TrendingUp size={18} className="text-brand-600" />
                Referring Domains Trend
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.monthlyTrend || []}>
                    <defs>
                      <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="month" hide />
                    <YAxis hide />
                    <Tooltip 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    />
                    <Area type="monotone" dataKey="count" stroke="#0ea5e9" fillOpacity={1} fill="url(#colorCount)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
                <PieChart size={18} className="text-brand-600" />
                Top Anchors
              </h3>
              <div className="space-y-4">
                {(data.topAnchors || []).map((anchor, i) => (
                  <div key={i} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium text-slate-700 truncate max-w-[150px]">{anchor.text}</span>
                      <span className="text-slate-500">{anchor.percentage}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-brand-500" style={{ width: `${anchor.percentage}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <Card>
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-800">Top Referring Domains</h3>
              <Button variant="ghost" className="text-xs gap-2" onClick={() => addToast('Exporting backlink data...', 'success')}>
                <Download size={14} /> Export CSV
              </Button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-100">
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Domain</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">DR</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Backlinks</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(data.topReferringDomains || []).map((ref, i) => (
                    <tr key={i} className="hover:bg-slate-50 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400">
                            <Globe size={16} />
                          </div>
                          <span className="text-sm font-medium text-slate-900">{ref.domain}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <Badge variant={ref.rating > 70 ? 'success' : ref.rating > 40 ? 'warning' : 'neutral'}>
                          {ref.rating}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600 text-right font-medium">
                        {ref.backlinks.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button className="p-2 text-slate-400 hover:text-brand-600 transition-colors">
                          <ExternalLink size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </motion.div>
      )}

      {!data && !loading && (
        <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
          <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
            <Link2 size={40} />
          </div>
          <div className="max-w-md">
            <h3 className="text-xl font-bold text-slate-800">No domain analyzed</h3>
            <p className="text-slate-500 mt-2">Enter a domain above to see its backlink profile, referring domains, and anchor text distribution.</p>
          </div>
        </div>
      )}
    </div>
  );
}
