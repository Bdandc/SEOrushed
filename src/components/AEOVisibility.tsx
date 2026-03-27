import React, { useState } from 'react';
import { HelpCircle, MessageSquare, Mic, Search, Link as LinkIcon, Award, CheckCircle2, AlertCircle } from 'lucide-react';
import { Card, Button, Input, Badge, cn, useToast } from './UI';
import { geminiService } from '../services/geminiService';
import { AEOAnalysis } from '../types';
import { motion } from 'motion/react';

export function AEOVisibility() {
  const [domain, setDomain] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<AEOAnalysis | null>(null);
  const [sources, setSources] = useState<any[]>([]);
  const { addToast } = useToast();

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!domain) return;
    
    setLoading(true);
    try {
      const result = await geminiService.analyzeAEO(domain);
      setData(result.data);
      setSources(result.sources);
      addToast('AEO analysis completed successfully', 'success');
    } catch (error) {
      console.error(error);
      addToast('Failed to analyze AEO visibility', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-500';
    if (score >= 50) return 'text-amber-500';
    return 'text-rose-500';
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4">
        <h1 className="text-3xl font-bold text-slate-900">AEO Visibility</h1>
        <p className="text-slate-500">Answer Engine Optimization: Track how well your site answers direct queries on Google, Alexa, and Siri.</p>
        
        <form onSubmit={handleSearch} className="flex gap-2 max-w-2xl">
          <Input 
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            placeholder="Enter domain (e.g. example.com)" 
            className="h-12 text-lg"
          />
          <Button type="submit" className="h-12 px-8 whitespace-nowrap shrink-0 min-w-max" disabled={loading}>
            {loading ? 'Analyzing...' : 'Analyze AEO'}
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="p-6">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Answer Score</p>
              <div className="flex items-baseline gap-2">
                <h3 className={cn("text-3xl font-bold", getScoreColor(data.answerScore))}>{data.answerScore}</h3>
                <span className="text-slate-400 text-sm">/ 100</span>
              </div>
              <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
                <HelpCircle size={14} />
                <span>Direct answer reliability</span>
              </div>
            </Card>

            <Card className="p-6">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Featured Snippets</p>
              <h3 className="text-3xl font-bold text-slate-900">{data.featuredSnippetCount}</h3>
              <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
                <Search size={14} />
                <span>Position zero presence</span>
              </div>
            </Card>

            <Card className="p-6">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">PAA Presence</p>
              <div className="flex items-baseline gap-2">
                <h3 className="text-3xl font-bold text-slate-900">{data.paaPresence}%</h3>
              </div>
              <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
                <MessageSquare size={14} />
                <span>People Also Ask coverage</span>
              </div>
            </Card>

            <Card className="p-6">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Voice Search</p>
              <div className="flex items-baseline gap-2">
                <h3 className={cn("text-3xl font-bold", getScoreColor(data.voiceSearchCompatibility))}>{data.voiceSearchCompatibility}%</h3>
              </div>
              <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
                <Mic size={14} />
                <span>Compatibility score</span>
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Top Answer Keywords */}
            <Card className="lg:col-span-2">
              <div className="p-6 border-b border-slate-100">
                <h3 className="font-bold text-slate-800">Top Answer Keywords</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                      <th className="px-6 py-3 font-semibold">Keyword</th>
                      <th className="px-6 py-3 font-semibold">Snippet Type</th>
                      <th className="px-6 py-3 font-semibold text-center">Position</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.topAnswerKeywords.map((kw, i) => (
                      <tr key={i} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 text-sm font-medium text-slate-900">{kw.keyword}</td>
                        <td className="px-6 py-4 text-sm text-slate-600">
                          <Badge variant="info">{kw.snippetType}</Badge>
                        </td>
                        <td className="px-6 py-4 text-sm text-center font-bold text-brand-600">
                          {kw.position === 0 ? '0 (Snippet)' : kw.position}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Recommendations */}
            <div className="space-y-8">
              <Card className="p-6">
                <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
                  <Award size={18} className="text-brand-600" />
                  AEO Recommendations
                </h3>
                <div className="space-y-4">
                  {data.recommendations.map((rec, i) => (
                    <div key={i} className="flex gap-3">
                      <div className="mt-0.5 text-emerald-500 shrink-0">
                        <CheckCircle2 size={16} />
                      </div>
                      <p className="text-sm text-slate-600 leading-relaxed">{rec}</p>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="p-6">
                <h3 className="font-bold text-slate-800 mb-4">Schema Health</h3>
                <div className="flex items-center gap-4">
                  <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className={cn("h-full rounded-full", getScoreColor(data.schemaHealth).replace('text-', 'bg-'))}
                      style={{ width: `${data.schemaHealth}%` }}
                    />
                  </div>
                  <span className="font-bold text-slate-700">{data.schemaHealth}%</span>
                </div>
                <p className="text-xs text-slate-400 mt-4">Structured data implementation quality for answer engines.</p>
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
            <HelpCircle size={40} />
          </div>
          <div className="max-w-md">
            <h3 className="text-xl font-bold text-slate-800">No AEO analysis performed</h3>
            <p className="text-slate-500 mt-2">Enter a domain above to analyze your visibility in answer engines and voice search.</p>
          </div>
        </div>
      )}
    </div>
  );
}
