import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const geminiService = {
  async analyzeDomain(domain: string) {
    const response = await ai.models.generateContent({
      // ... same config ...
      model: "gemini-3-flash-preview",
      contents: `Analyze the following domain for SEO and marketing intelligence: ${domain}. 
      Use Google Search to find current traffic estimates, keyword rankings, and competitor data.
      Provide a JSON response with:
      - estimatedMonthlyTraffic (number)
      - organicKeywordsCount (number)
      - backlinkCount (number)
      - domainAuthority (1-100)
      - topOrganicKeywords (array of {keyword, volume, position, difficulty})
      - mainCompetitors (array of strings)
      - seoHealthScore (1-100)
      - topInsights (array of strings)`,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            estimatedMonthlyTraffic: { type: Type.NUMBER },
            organicKeywordsCount: { type: Type.NUMBER },
            backlinkCount: { type: Type.NUMBER },
            domainAuthority: { type: Type.NUMBER },
            topOrganicKeywords: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  keyword: { type: Type.STRING },
                  volume: { type: Type.NUMBER },
                  position: { type: Type.NUMBER },
                  difficulty: { type: Type.NUMBER }
                }
              }
            },
            mainCompetitors: { type: Type.ARRAY, items: { type: Type.STRING } },
            seoHealthScore: { type: Type.NUMBER },
            topInsights: { type: Type.ARRAY, items: { type: Type.STRING } }
          }
        }
      }
    });

    const sources = (response.candidates?.[0]?.groundingMetadata?.groundingChunks || [])
      .map(chunk => ({
        title: chunk.web?.title,
        uri: chunk.web?.uri
      }))
      .filter(s => s.uri);

    return {
      data: JSON.parse(response.text || "{}"),
      sources
    };
  },

  async researchKeyword(keyword: string) {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Provide SEO keyword research for: ${keyword}.
      Use Google Search to find current search volumes, difficulty levels, and trends.
      Provide a JSON response with:
      - searchVolume (number)
      - keywordDifficulty (1-100)
      - cpc (number)
      - intent (string: Informational, Navigational, Commercial, Transactional)
      - relatedKeywords (array of {keyword, volume, difficulty})
      - questions (array of strings)
      - trendData (array of {month, volume})`,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            searchVolume: { type: Type.NUMBER },
            keywordDifficulty: { type: Type.NUMBER },
            cpc: { type: Type.NUMBER },
            intent: { type: Type.STRING },
            relatedKeywords: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  keyword: { type: Type.STRING },
                  volume: { type: Type.NUMBER },
                  difficulty: { type: Type.NUMBER }
                }
              }
            },
            questions: { type: Type.ARRAY, items: { type: Type.STRING } },
            trendData: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  month: { type: Type.STRING },
                  volume: { type: Type.NUMBER }
                }
              }
            }
          }
        }
      }
    });

    const sources = (response.candidates?.[0]?.groundingMetadata?.groundingChunks || [])
      .map(chunk => ({
        title: chunk.web?.title,
        uri: chunk.web?.uri
      }))
      .filter(s => s.uri);

    return {
      data: JSON.parse(response.text || "{}"),
      sources
    };
  },

  async runSiteAudit(domain: string) {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Perform a comprehensive technical SEO audit for the domain: ${domain}.
      Use Google Search to find detailed information about its performance (LCP, FCP, load time), mobile friendliness, crawlability (robots.txt, sitemap), and common technical issues.
      You MUST provide a value for EVERY field in the JSON response. If a specific metric is hard to find, provide a reasonable estimate based on similar sites or general web data for that domain.
      Provide a JSON response with:
      - overallScore (0-100, mandatory)
      - performanceScore (0-100, mandatory)
      - accessibilityScore (0-100, mandatory)
      - bestPracticesScore (0-100, mandatory)
      - seoScore (0-100, mandatory)
      - issues (array of {type: 'critical'|'warning'|'info', title, description, impact}, provide at least 3-5 common issues found or likely for this domain)
      - siteSpeed ({loadTime, firstContentfulPaint, largestContentfulPaint}, use realistic values like '1.2s')
      - mobileFriendliness ({isMobileFriendly: boolean, issues: array of strings explaining why or potential improvements})
      - crawlability ({robotsTxtFound: boolean, sitemapFound: boolean, indexedPages: number})`,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallScore: { type: Type.NUMBER },
            performanceScore: { type: Type.NUMBER },
            accessibilityScore: { type: Type.NUMBER },
            bestPracticesScore: { type: Type.NUMBER },
            seoScore: { type: Type.NUMBER },
            issues: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING },
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  impact: { type: Type.STRING }
                }
              }
            },
            siteSpeed: {
              type: Type.OBJECT,
              properties: {
                loadTime: { type: Type.STRING },
                firstContentfulPaint: { type: Type.STRING },
                largestContentfulPaint: { type: Type.STRING }
              }
            },
            mobileFriendliness: {
              type: Type.OBJECT,
              properties: {
                isMobileFriendly: { type: Type.BOOLEAN },
                issues: { type: Type.ARRAY, items: { type: Type.STRING } }
              }
            },
            crawlability: {
              type: Type.OBJECT,
              properties: {
                robotsTxtFound: { type: Type.BOOLEAN },
                sitemapFound: { type: Type.BOOLEAN },
                indexedPages: { type: Type.NUMBER }
              }
            }
          }
        }
      }
    });

    const sources = (response.candidates?.[0]?.groundingMetadata?.groundingChunks || [])
      .map(chunk => ({
        title: chunk.web?.title,
        uri: chunk.web?.uri
      }))
      .filter(s => s.uri);

    return {
      data: JSON.parse(response.text || "{}"),
      sources
    };
  },

  async analyzeBacklinks(domain: string) {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze the backlink profile for the domain: ${domain}.
      Use Google Search to find information about its total backlinks, referring domains, top referring sites, and anchor text distribution.
      Provide a JSON response with:
      - totalBacklinks (number)
      - referringDomains (number)
      - domainRating (0-100)
      - topReferringDomains (array of {domain, backlinks, rating})
      - topAnchors (array of {text, percentage})
      - backlinkTypes ({dofollow: number, nofollow: number})
      - monthlyTrend (array of {month, count})`,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            totalBacklinks: { type: Type.NUMBER },
            referringDomains: { type: Type.NUMBER },
            domainRating: { type: Type.NUMBER },
            topReferringDomains: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  domain: { type: Type.STRING },
                  backlinks: { type: Type.NUMBER },
                  rating: { type: Type.NUMBER }
                }
              }
            },
            topAnchors: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  text: { type: Type.STRING },
                  percentage: { type: Type.NUMBER }
                }
              }
            },
            backlinkTypes: {
              type: Type.OBJECT,
              properties: {
                dofollow: { type: Type.NUMBER },
                nofollow: { type: Type.NUMBER }
              }
            },
            monthlyTrend: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  month: { type: Type.STRING },
                  count: { type: Type.NUMBER }
                }
              }
            }
          }
        }
      }
    });

    const sources = (response.candidates?.[0]?.groundingMetadata?.groundingChunks || [])
      .map(chunk => ({
        title: chunk.web?.title,
        uri: chunk.web?.uri
      }))
      .filter(s => s.uri);

    return {
      data: JSON.parse(response.text || "{}"),
      sources
    };
  },

  async trackPosition(domain: string) {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Provide position tracking data for the domain: ${domain}.
      Use Google Search to find its current rankings for its top keywords and how they have changed recently.
      Provide a JSON response with:
      - visibilityScore (0-100)
      - averagePosition (number)
      - estimatedTraffic (number)
      - keywordRankings (array of {keyword, position, change, volume, url})
      - rankingDistribution ({top3: number, top10: number, top20: number, top100: number})
      - competitors (array of {domain, visibility})`,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            visibilityScore: { type: Type.NUMBER },
            averagePosition: { type: Type.NUMBER },
            estimatedTraffic: { type: Type.NUMBER },
            keywordRankings: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  keyword: { type: Type.STRING },
                  position: { type: Type.NUMBER },
                  change: { type: Type.NUMBER },
                  volume: { type: Type.NUMBER },
                  url: { type: Type.STRING }
                }
              }
            },
            rankingDistribution: {
              type: Type.OBJECT,
              properties: {
                top3: { type: Type.NUMBER },
                top10: { type: Type.NUMBER },
                top20: { type: Type.NUMBER },
                top100: { type: Type.NUMBER }
              }
            },
            competitors: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  domain: { type: Type.STRING },
                  visibility: { type: Type.NUMBER }
                }
              }
            }
          }
        }
      }
    });

    const sources = (response.candidates?.[0]?.groundingMetadata?.groundingChunks || [])
      .map(chunk => ({
        title: chunk.web?.title,
        uri: chunk.web?.uri
      }))
      .filter(s => s.uri);

    return {
      data: JSON.parse(response.text || "{}"),
      sources
    };
  },

  async analyzeAEO(domain: string) {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze the Answer Engine Optimization (AEO) visibility for the domain: ${domain}.
      Focus on how well the site provides direct answers to user queries on platforms like Google Search (Featured Snippets), Alexa, and Siri.
      Provide a JSON response with:
      - answerScore (0-100)
      - featuredSnippetCount (number)
      - paaPresence (0-100, percentage of keywords appearing in People Also Ask)
      - schemaHealth (0-100)
      - topAnswerKeywords (array of {keyword, snippetType, position})
      - voiceSearchCompatibility (0-100)
      - recommendations (array of strings)`,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            answerScore: { type: Type.NUMBER },
            featuredSnippetCount: { type: Type.NUMBER },
            paaPresence: { type: Type.NUMBER },
            schemaHealth: { type: Type.NUMBER },
            topAnswerKeywords: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  keyword: { type: Type.STRING },
                  snippetType: { type: Type.STRING },
                  position: { type: Type.NUMBER }
                }
              }
            },
            voiceSearchCompatibility: { type: Type.NUMBER },
            recommendations: { type: Type.ARRAY, items: { type: Type.STRING } }
          }
        }
      }
    });

    const sources = (response.candidates?.[0]?.groundingMetadata?.groundingChunks || [])
      .map(chunk => ({
        title: chunk.web?.title,
        uri: chunk.web?.uri
      }))
      .filter(s => s.uri);

    return {
      data: JSON.parse(response.text || "{}"),
      sources
    };
  },

  async analyzeGEO(domain: string) {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze the Generative Engine Optimization (GEO) visibility for the domain: ${domain}.
      Focus on visibility in AI-powered search results (Google AI Overviews, Perplexity, ChatGPT Search).
      Provide a JSON response with:
      - generativeVisibilityScore (0-100)
      - aiCitationRate (number, estimated mentions per 100 queries)
      - brandSentimentInAI (string: Positive, Neutral, Negative)
      - topGenerativeTopics (array of {topic, visibility, sentiment})
      - sourceAuthorityInLLMs (0-100)
      - generativeOptimizationTips (array of strings)`,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            generativeVisibilityScore: { type: Type.NUMBER },
            aiCitationRate: { type: Type.NUMBER },
            brandSentimentInAI: { type: Type.STRING },
            topGenerativeTopics: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  topic: { type: Type.STRING },
                  visibility: { type: Type.NUMBER },
                  sentiment: { type: Type.STRING }
                }
              }
            },
            sourceAuthorityInLLMs: { type: Type.NUMBER },
            generativeOptimizationTips: { type: Type.ARRAY, items: { type: Type.STRING } }
          }
        }
      }
    });

    const sources = (response.candidates?.[0]?.groundingMetadata?.groundingChunks || [])
      .map(chunk => ({
        title: chunk.web?.title,
        uri: chunk.web?.uri
      }))
      .filter(s => s.uri);

    return {
      data: JSON.parse(response.text || "{}"),
      sources
    };
  }
};
