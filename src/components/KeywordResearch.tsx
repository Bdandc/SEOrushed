import React, { useState } from 'react';
import { Search, TrendingUp, DollarSign, Target, HelpCircle, ChevronRight, Plus, Key, Download } from 'lucide-react';
import { Card, Button, Input, Badge, cn, useToast } from './UI';
import { geminiService } from '../services/geminiService';
import { KeywordAnalysis } from '../types';
import { 
  AreaChart,
  Area,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer
} from 'recharts';
import { motion } from 'motion/react';

export function KeywordResearch({ initialQuery }: { initialQuery?: string }) {
  const [keyword, setKeyword] = useState(initialQuery || '');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<KeywordAnalysis | null>(null);
  const [sources, setSources] = useState<any[]>([]);
  const { addToast } = useToast();

  React.useEffect(() => {
    if (initialQuery) {
      performSearch(initialQuery);
    }
  }, [initialQuery]);

  const performSearch = async (targetKeyword: string) => {
    setKeyword(targetKeyword);
    setLoading(true);
    try {
      const result = await geminiService.researchKeyword(targetKeyword);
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
    if (!keyword) return;
    performSearch(keyword);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4">
        <h1 className="text-3xl font-bold text-slate-900">Keyword Research</h1>
        <p className="text-slate-500">Discover search volume, difficulty, and related keywords to power your content strategy.</p>
        
        <form onSubmit={handleSearch} className="flex gap-2 max-w-2xl">
          <Input 
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Enter keyword (e.g. best running shoes)" 
            className="h-12 text-lg"
          />
          <Button type="submit" className="h-12 px-8 whitespace-nowrap shrink-0" disabled={loading}>
            {loading ? 'Researching...' : 'Analyze'}
          </Button>
        </form>
      </div>

      {data && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          {/* Main Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="p-6">
              <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Search Volume</p>
              <div className="flex items-baseline gap-2 mt-1">
                <h3 className="text-3xl font-bold">{(data.searchVolume || 0).toLocaleString()}</h3>
                <span className="text-slate-400 text-sm">/mo</span>
              </div>
              <div className="mt-4 h-12">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.trendData || []}>
                    <Area type="monotone" dataKey="volume" stroke="#0ea5e9" fill="#e0f2fe" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="p-6">
              <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Keyword Difficulty</p>
              <div className="flex items-baseline gap-2 mt-1">
                <h3 className="text-3xl font-bold">{data.keywordDifficulty}%</h3>
              </div>
              <div className="mt-4">
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className={cn(
                      "h-full rounded-full",
                      data.keywordDifficulty > 70 ? "bg-rose-500" : data.keywordDifficulty > 40 ? "bg-amber-500" : "bg-emerald-500"
                    )}
                    style={{ width: `${data.keywordDifficulty}%` }}
                  />
                </div>
                <p className="text-xs text-slate-500 mt-2">
                  {data.keywordDifficulty > 70 ? 'Very hard to rank' : data.keywordDifficulty > 40 ? 'Moderate difficulty' : 'Easy to rank'}
                </p>
              </div>
            </Card>

            <Card className="p-6">
              <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">CPC (USD)</p>
              <div className="flex items-baseline gap-2 mt-1">
                <h3 className="text-3xl font-bold">${data.cpc.toFixed(2)}</h3>
              </div>
              <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
                <DollarSign size={14} className="text-emerald-500" />
                Competitive ad pricing
              </div>
            </Card>

            <Card className="p-6">
              <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Search Intent</p>
              <div className="flex items-baseline gap-2 mt-1">
                <h3 className="text-2xl font-bold text-brand-600">{data.intent}</h3>
              </div>
              <div className="mt-4 flex items-center gap-2">
                <Badge variant="info">Verified</Badge>
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Variations */}
            <Card>
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <h3 className="font-bold text-slate-800">Keyword Variations</h3>
                <Button variant="ghost" className="text-xs gap-2" onClick={() => addToast('Exporting variations...', 'success')}>
                  <Download size={14} /> Export
                </Button>
              </div>
              <div className="divide-y divide-slate-100">
                {(data.relatedKeywords || []).map((kw, i) => (
                  <div key={i} className="px-6 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors group">
                    <div>
                      <p 
                        className="text-sm font-medium text-slate-900 hover:text-brand-600 cursor-pointer transition-colors"
                        onClick={() => performSearch(kw.keyword)}
                      >
                        {kw.keyword}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">{kw.volume.toLocaleString()} searches</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-xs font-bold text-slate-700">{kw.difficulty}%</p>
                        <p className="text-[10px] text-slate-400 uppercase">KD</p>
                      </div>
                      <button className="p-1.5 rounded-md border border-slate-200 text-slate-400 hover:text-brand-600 hover:border-brand-200 hover:bg-brand-50 transition-all">
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Questions */}
            <Card>
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <h3 className="font-bold text-slate-800">Questions</h3>
                <Button variant="ghost" className="text-xs">View all</Button>
              </div>
              <div className="p-6 space-y-4">
                {(data.questions || []).map((q, i) => (
                  <div 
                    key={i} 
                    onClick={() => performSearch(q)}
                    className="flex gap-4 items-start p-4 rounded-xl bg-slate-50 border border-slate-100 hover:border-brand-200 transition-all cursor-pointer group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-brand-600 shrink-0 shadow-sm">
                      <HelpCircle size={18} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-800 group-hover:text-brand-700 transition-colors">{q}</p>
                      <p className="text-xs text-slate-400 mt-1">Informational intent</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <div className="space-y-8">
              {sources.length > 0 && (
                <Card className="p-6">
                  <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <TrendingUp size={18} className="text-brand-600" />
                    Data Sources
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
            <Key size={40} />
          </div>
          <div className="max-w-md">
            <h3 className="text-xl font-bold text-slate-800">Start your research</h3>
            <p className="text-slate-500 mt-2">Enter any keyword to see its monthly search volume, competition level, and related search terms.</p>
          </div>
        </div>
      )}
    </div>
  );
}

// Helper function for class merging removed as it is imported from UI.tsx
