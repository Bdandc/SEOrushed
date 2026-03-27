export interface DomainAnalysis {
  estimatedMonthlyTraffic: number;
  organicKeywordsCount: number;
  backlinkCount: number;
  domainAuthority: number;
  topOrganicKeywords: Array<{
    keyword: string;
    volume: number;
    position: number;
    difficulty: number;
  }>;
  mainCompetitors: string[];
  seoHealthScore: number;
  topInsights: string[];
}

export interface KeywordAnalysis {
  searchVolume: number;
  keywordDifficulty: number;
  cpc: number;
  intent: string;
  relatedKeywords: Array<{
    keyword: string;
    volume: number;
    difficulty: number;
  }>;
  questions: string[];
  trendData: Array<{
    month: string;
    volume: number;
  }>;
}

export interface Project {
  id: number;
  name: string;
  domain: string;
  created_at: string;
}

export interface SiteAuditResult {
  overallScore: number;
  performanceScore: number;
  accessibilityScore: number;
  bestPracticesScore: number;
  seoScore: number;
  issues: Array<{
    type: 'critical' | 'warning' | 'info';
    title: string;
    description: string;
    impact: string;
  }>;
  siteSpeed: {
    loadTime: string;
    firstContentfulPaint: string;
    largestContentfulPaint: string;
  };
  mobileFriendliness: {
    isMobileFriendly: boolean;
    issues: string[];
  };
  crawlability: {
    robotsTxtFound: boolean;
    sitemapFound: boolean;
    indexedPages: number;
  };
}

export interface BacklinkAnalysis {
  totalBacklinks: number;
  referringDomains: number;
  domainRating: number;
  topReferringDomains: Array<{
    domain: string;
    backlinks: number;
    rating: number;
  }>;
  topAnchors: Array<{
    text: string;
    percentage: number;
  }>;
  backlinkTypes: {
    dofollow: number;
    nofollow: number;
  };
  monthlyTrend: Array<{
    month: string;
    count: number;
  }>;
}

export interface PositionTracking {
  visibilityScore: number;
  averagePosition: number;
  estimatedTraffic: number;
  keywordRankings: Array<{
    keyword: string;
    position: number;
    change: number;
    volume: number;
    url: string;
  }>;
  rankingDistribution: {
    top3: number;
    top10: number;
    top20: number;
    top100: number;
  };
  competitors: Array<{
    domain: string;
    visibility: number;
  }>;
}

export interface AEOAnalysis {
  answerScore: number;
  featuredSnippetCount: number;
  paaPresence: number;
  schemaHealth: number;
  topAnswerKeywords: {
    keyword: string;
    snippetType: string;
    position: number;
  }[];
  voiceSearchCompatibility: number;
  recommendations: string[];
}

export interface GEOAnalysis {
  generativeVisibilityScore: number;
  aiCitationRate: number;
  brandSentimentInAI: string;
  topGenerativeTopics: {
    topic: string;
    visibility: number;
    sentiment: string;
  }[];
  sourceAuthorityInLLMs: number;
  generativeOptimizationTips: string[];
}
