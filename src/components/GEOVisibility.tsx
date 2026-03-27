import React, { useState } from 'react';
import { Sparkles, Quote, TrendingUp, Search, Link as LinkIcon, Award, CheckCircle2, AlertCircle, MessageSquare } from 'lucide-react';
import { Card, Button, Input, Badge, cn, useToast } from './UI';
import { geminiService } from '../services/geminiService';
import { GEOAnalysis } from '../types';
import { motion } from 'motion/react';

export function GEOVisibility() {
  const [domain, setDomain] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<GEOAnalysis | null>(null);
  const [sources, setSources] = useState<any[]>([]);
  const { addToast } = useToast();

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!domain) return;
    
    setLoading(true);
    try {
      const result = await geminiService.analyzeGEO(domain);
      setData(result.data);
      setSources(result.sources);
      addToast('GEO analysis completed successfully', 'success');
    } catch (error) {
      console.error(error);
      addToast('Failed to analyze GEO visibility', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-500';
    if (score >= 50) return 'text-amber-500';
    return 'text-rose-500';
  };

  const getSentimentColor = (sentiment: string) => {
    if (sentiment === 'Positive') return 'text-emerald-600 bg-emerald-50';
    if (sentiment === 'Negative') return 'text-rose-600 bg-rose-50';
    return 'text-slate-600 bg-slate-50';
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4">
        <h1 className="text-3xl font-bold text-slate-900">GEO Visibility</h1>
        <p className="text-slate-500">Generative Engine Optimization: Track your visibility in AI-powered search results like Google AI Overviews, ChatGPT, and Perplexity.</p>
        
        <form onSubmit={handleSearch} className="flex gap-2 max-w-2xl">
          <Input 
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            placeholder="Enter domain (e.g. example.com)" 
            className="h-12 text-lg"
          />
          <Button type="submit" className="h-12 px-8 whitespace-nowrap shrink-0 min-w-max" disabled={loading}>
            {loading ? 'Analyzing...' : 'Analyze GEO'}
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
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Generative Score</p>
              <div className="flex items-baseline gap-2">
                <h3 className={cn("text-3xl font-bold", getScoreColor(data.generativeVisibilityScore))}>{data.generativeVisibilityScore}</h3>
                <span className="text-slate-400 text-sm">/ 100</span>
              </div>
              <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
                <Sparkles size={14} className="text-brand-600" />
                <span>AI search presence</span>
              </div>
            </Card>

            <Card className="p-6">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">AI Citation Rate</p>
              <div className="flex items-baseline gap-2">
                <h3 className="text-3xl font-bold text-slate-900">{data.aiCitationRate}%</h3>
              </div>
              <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
                <Quote size={14} />
                <span>Mentions per 100 queries</span>
              </div>
            </Card>

            <Card className="p-6">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Brand Sentiment</p>
              <div className="flex items-baseline gap-2">
                <h3 className={cn("text-3xl font-bold", getSentimentColor(data.brandSentimentInAI).split(' ')[0])}>
                  {data.brandSentimentInAI}
                </h3>
              </div>
              <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
                <MessageSquare size={14} />
                <span>AI response sentiment</span>
              </div>
            </Card>

            <Card className="p-6">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">LLM Authority</p>
              <div className="flex items-baseline gap-2">
                <h3 className={cn("text-3xl font-bold", getScoreColor(data.sourceAuthorityInLLMs))}>{data.sourceAuthorityInLLMs}%</h3>
              </div>
              <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
                <Award size={14} />
                <span>Source reliability score</span>
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Top Generative Topics */}
            <Card className="lg:col-span-2">
              <div className="p-6 border-b border-slate-100">
                <h3 className="font-bold text-slate-800">Top Generative Topics</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                      <th className="px-6 py-3 font-semibold">Topic</th>
                      <th className="px-6 py-3 font-semibold">Visibility</th>
                      <th className="px-6 py-3 font-semibold text-center">Sentiment</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.topGenerativeTopics.map((item, i) => (
                      <tr key={i} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 text-sm font-medium text-slate-900">{item.topic}</td>
                        <td className="px-6 py-4 text-sm text-slate-600">
                          <div className="flex items-center gap-2">
                            <div className="w-12 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-brand-600 rounded-full"
                                style={{ width: `${item.visibility}%` }}
                              />
                            </div>
                            <span className="text-xs text-slate-500">{item.visibility}%</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-center">
                          <Badge className={getSentimentColor(item.sentiment)}>{item.sentiment}</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Optimization Tips */}
            <div className="space-y-8">
              <Card className="p-6">
                <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
                  <Sparkles size={18} className="text-brand-600" />
                  GEO Optimization Tips
                </h3>
                <div className="space-y-4">
                  {data.generativeOptimizationTips.map((tip, i) => (
                    <div key={i} className="flex gap-3">
                      <div className="mt-0.5 text-emerald-500 shrink-0">
                        <CheckCircle2 size={16} />
                      </div>
                      <p className="text-sm text-slate-600 leading-relaxed">{tip}</p>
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
            <Sparkles size={40} />
          </div>
          <div className="max-w-md">
            <h3 className="text-xl font-bold text-slate-800">No GEO analysis performed</h3>
            <p className="text-slate-500 mt-2">Enter a domain above to analyze your visibility in AI-powered search results and generative engines.</p>
          </div>
        </div>
      )}
    </div>
  );
}
