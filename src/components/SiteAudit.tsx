import React, { useState } from 'react';
import { ShieldCheck, AlertTriangle, CheckCircle2, Info, Zap, Smartphone, Search, Link as LinkIcon, ChevronRight, Download } from 'lucide-react';
import { Card, Button, Input, Badge, cn, useToast } from './UI';
import { geminiService } from '../services/geminiService';
import { SiteAuditResult } from '../types';
import { motion } from 'motion/react';

export function SiteAudit() {
  const [domain, setDomain] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<SiteAuditResult | null>(null);
  const [sources, setSources] = useState<any[]>([]);
  const { addToast } = useToast();

  const handleAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!domain) return;
    
    setLoading(true);
    try {
      const result = await geminiService.runSiteAudit(domain);
      setData(result.data);
      setSources(result.sources);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-emerald-500';
    if (score >= 50) return 'text-amber-500';
    return 'text-rose-500';
  };

  const getScoreBg = (score: number) => {
    if (score >= 90) return 'bg-emerald-500';
    if (score >= 50) return 'bg-amber-500';
    return 'bg-rose-500';
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4">
        <h1 className="text-3xl font-bold text-slate-900">Site Audit</h1>
        <p className="text-slate-500">Analyze your website's technical SEO health, performance, and accessibility.</p>
        
        <form onSubmit={handleAudit} className="flex gap-2 max-w-2xl">
          <Input 
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            placeholder="Enter domain (e.g. example.com)" 
            className="h-12 text-lg"
          />
          <Button type="submit" className="h-12 px-8 whitespace-nowrap shrink-0 min-w-max" disabled={loading}>
            {loading ? 'Auditing...' : 'Run Audit'}
          </Button>
        </form>
      </div>

      {data && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          {/* Overall Scores */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
            <Card className="p-6 flex flex-col items-center text-center">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Overall</p>
              <div className="relative w-24 h-24 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90">
                  <circle cx="48" cy="48" r="40" fill="transparent" stroke="#f1f5f9" strokeWidth="8" />
                  <circle 
                    cx="48" cy="48" r="40" fill="transparent" 
                    stroke={data.overallScore >= 90 ? '#10b981' : data.overallScore >= 50 ? '#f59e0b' : '#f43f5e'} 
                    strokeWidth="8" 
                    strokeDasharray={2 * Math.PI * 40}
                    strokeDashoffset={2 * Math.PI * 40 * (1 - (data.overallScore || 0) / 100)}
                    strokeLinecap="round"
                  />
                </svg>
                <span className={cn("absolute text-2xl font-bold", getScoreColor(data.overallScore || 0))}>
                  {data.overallScore || 0}
                </span>
              </div>
            </Card>

            {[
              { label: 'Performance', score: data.performanceScore },
              { label: 'Accessibility', score: data.accessibilityScore },
              { label: 'Best Practices', score: data.bestPracticesScore },
              { label: 'SEO', score: data.seoScore },
            ].map((item, i) => (
              <Card key={i} className="p-6 flex flex-col items-center text-center">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">{item.label}</p>
                <div className="relative w-20 h-20 flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90">
                    <circle cx="40" cy="40" r="34" fill="transparent" stroke="#f1f5f9" strokeWidth="6" />
                    <circle 
                      cx="40" cy="40" r="34" fill="transparent" 
                      stroke={item.score >= 90 ? '#10b981' : item.score >= 50 ? '#f59e0b' : '#f43f5e'} 
                      strokeWidth="6" 
                      strokeDasharray={2 * Math.PI * 34}
                      strokeDashoffset={2 * Math.PI * 34 * (1 - (item.score || 0) / 100)}
                      strokeLinecap="round"
                    />
                  </svg>
                  <span className={cn("absolute text-xl font-bold", getScoreColor(item.score || 0))}>
                    {item.score || 0}
                  </span>
                </div>
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Issues List */}
            <Card className="lg:col-span-2">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <h3 className="font-bold text-slate-800">Identified Issues</h3>
                <div className="flex gap-2">
                  <Button variant="ghost" className="text-xs gap-2" onClick={() => addToast('Exporting issues report...', 'success')}>
                    <Download size={14} /> Export
                  </Button>
                  <Badge variant="error">{(data.issues || []).filter(i => i.type === 'critical').length} Critical</Badge>
                  <Badge variant="warning">{(data.issues || []).filter(i => i.type === 'warning').length} Warnings</Badge>
                </div>
              </div>
              <div className="divide-y divide-slate-100">
                {(data.issues || []).length > 0 ? (data.issues || []).map((issue, i) => (
                  <div key={i} className="p-6 flex gap-4 hover:bg-slate-50 transition-colors">
                    <div className={cn(
                      "mt-1 p-2 rounded-lg shrink-0",
                      issue.type === 'critical' ? "bg-rose-50 text-rose-600" : 
                      issue.type === 'warning' ? "bg-amber-50 text-amber-600" : "bg-blue-50 text-blue-600"
                    )}>
                      {issue.type === 'critical' ? <AlertTriangle size={20} /> : 
                       issue.type === 'warning' ? <AlertTriangle size={20} /> : <Info size={20} />}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="font-bold text-slate-800">{issue.title}</h4>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Impact: {issue.impact}</span>
                      </div>
                      <p className="text-sm text-slate-600 leading-relaxed">{issue.description}</p>
                    </div>
                  </div>
                )) : (
                  <div className="p-12 text-center text-slate-400">
                    <CheckCircle2 size={48} className="mx-auto mb-4 opacity-20" />
                    <p>No critical issues or warnings identified.</p>
                  </div>
                )}
              </div>
            </Card>

            {/* Technical Details */}
            <div className="space-y-8">
              <Card className="p-6">
                <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
                  <Zap size={18} className="text-amber-500" />
                  Site Speed
                </h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-500">Load Time</span>
                    <span className="text-sm font-bold text-slate-800">{data.siteSpeed?.loadTime || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-500">FCP</span>
                    <span className="text-sm font-bold text-slate-800">{data.siteSpeed?.firstContentfulPaint || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-500">LCP</span>
                    <span className="text-sm font-bold text-slate-800">{data.siteSpeed?.largestContentfulPaint || 'N/A'}</span>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
                  <Smartphone size={18} className="text-blue-500" />
                  Mobile Friendliness
                </h3>
                <div className="flex items-center gap-3 mb-4">
                  {data.mobileFriendliness?.isMobileFriendly ? (
                    <div className="flex items-center gap-2 text-emerald-600 font-bold text-sm">
                      <CheckCircle2 size={18} />
                      Mobile Friendly
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-rose-600 font-bold text-sm">
                      <AlertTriangle size={18} />
                      Not Mobile Friendly
                    </div>
                  )}
                </div>
                <ul className="space-y-2">
                  {(data.mobileFriendliness?.issues || []).map((issue, i) => (
                    <li key={i} className="text-xs text-slate-500 flex gap-2">
                      <span className="text-rose-400">•</span>
                      {issue}
                    </li>
                  ))}
                </ul>
              </Card>

              <Card className="p-6">
                <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
                  <Search size={18} className="text-brand-600" />
                  Crawlability
                </h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-500">robots.txt</span>
                    {data.crawlability?.robotsTxtFound ? 
                      <Badge variant="success">Found</Badge> : <Badge variant="error">Missing</Badge>}
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-500">Sitemap</span>
                    {data.crawlability?.sitemapFound ? 
                      <Badge variant="success">Found</Badge> : <Badge variant="error">Missing</Badge>}
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-500">Indexed Pages</span>
                    <span className="text-sm font-bold text-slate-800">{(data.crawlability?.indexedPages || 0).toLocaleString()}</span>
                  </div>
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
            <ShieldCheck size={40} />
          </div>
          <div className="max-w-md">
            <h3 className="text-xl font-bold text-slate-800">No audit performed</h3>
            <p className="text-slate-500 mt-2">Enter a domain above to run a comprehensive technical SEO audit and identify issues.</p>
          </div>
        </div>
      )}
    </div>
  );
}
