import fs from 'node:fs/promises';

const owner = 'ryannamdar';
const api = 'https://api.github.com';
const headers = {
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
  ...(process.env.GITHUB_TOKEN ? { Authorization: 'Bearer ' + process.env.GITHUB_TOKEN } : {})
};
const featured = {
  "growthpilot-ai-skill": {
    "name": "GrowthPilot AI",
    "category": "Growth Strategy & Marketing",
    "icon": "📈",
    "description": "AI-powered growth strategist for customer acquisition, retention, conversion optimization, growth experiments, marketing analytics, and business scaling."
  },
  "brandpilot-ai-skill": {
    "name": "BrandPilot AI",
    "category": "Brand Strategy & Identity",
    "icon": "✨",
    "description": "AI-powered brand strategist for brand positioning, naming, identity development, messaging, visual direction, brand guidelines, and brand growth."
  },
  "uxpilot-ai-skill": {
    "name": "UXPilot AI",
    "category": "UX/UI Design",
    "icon": "🎨",
    "description": "AI-powered UX/UI design assistant for user research, wireframes, website and app interfaces, design systems, usability testing, accessibility, and user experience optimization."
  },
  "pitchcraft-ai-skill": {
    "name": "PitchCraft AI",
    "category": "Presentation & Storytelling",
    "icon": "🎤",
    "description": "AI presentation strategist for investor pitch decks, business presentations, sales proposals, slide storytelling, speaker notes, and professional presentation design."
  },
  "careerpilot-ai-skill": {
    "name": "CareerPilot AI",
    "category": "Career Development",
    "icon": "🧭",
    "description": "AI-powered career coach for resume optimization, job applications, interview preparation, career planning, LinkedIn profiles, and professional growth."
  },
  "productpilot-ai-skill": {
    "name": "ProductPilot AI",
    "category": "Product Management",
    "icon": "🧭",
    "description": "AI product management assistant for product strategy, discovery, roadmaps, PRDs, feature prioritization, user stories, product analytics, and launches."
  },
  "legalmind-ai-skill": {
    "name": "LegalMind AI",
    "category": "Legal & Compliance",
    "icon": "⚖️",
    "description": "Jurisdiction-aware legal research and document assistant for contract analysis, legal drafting, policy reviews, and plain-language legal explanations."
  },
  "cybershield-ai-skill": {
    "name": "CyberShield AI",
    "category": "Cybersecurity",
    "icon": "🛡️",
    "description": "Defensive cybersecurity assistant for authorized security assessments, vulnerability triage, secure coding, threat awareness, incident response, and practical risk reduction."
  },
  "datapilot-ai-skill": {
    "name": "DataPilot AI",
    "category": "Data & Analytics",
    "icon": "📊",
    "description": "Analyze datasets and spreadsheets, clean data, write SQL, uncover trends, create visualizations, and deliver evidence-based business insights."
  },
  "tokenwise-ai-skill": {
    "name": "TokenWise",
    "category": "Productivity",
    "icon": "⚡",
    "description": "Use AI more efficiently with concise outputs, lower token waste, and practical quality-preserving workflows."
  },
  "faceless-youtube-creator": {
    "name": "Faceless YouTube Creator",
    "category": "Content Creation",
    "icon": "▶️",
    "description": "Plan and produce faceless YouTube videos, from channel strategy and scripts to visuals, SEO, and Shorts."
  },
  "promptmaster-ai-skill": {
    "name": "PromptMaster",
    "category": "Productivity",
    "icon": "✍️",
    "description": "Design, improve, debug, and evaluate prompts for writing, coding, research, agents, and creative AI."
  },
  "autoflow-ai-skill": {
    "name": "AutoFlow AI",
    "category": "Automation",
    "icon": "⚙️",
    "description": "Design reliable business automations and AI agents with APIs, webhooks, approvals, and monitoring."
  },
  "codepilot-ai-skill": {
    "name": "CodePilot AI",
    "category": "Development",
    "icon": "⌘",
    "description": "A software-engineering partner for architecture, implementation, debugging, testing, reviews, and releases."
  },
  "deepresearch-ai-skill": {
    "name": "DeepResearch AI",
    "category": "Research",
    "icon": "🔎",
    "description": "Conduct rigorous research, verify claims, assess sources, and turn evidence into clear reports."
  },
  "viralcontent-ai-skill": {
    "name": "ViralContent AI",
    "category": "Content Creation",
    "icon": "🚀",
    "description": "Create platform-aware social content, hooks, scripts, captions, calendars, and performance reviews."
  },
  "globalwriter-ai-skill": {
    "name": "GlobalWriter AI",
    "category": "Writing & Language",
    "icon": "🌍",
    "description": "Translate, localize, proofread, and adapt multilingual content while preserving meaning and tone."
  },
  "partnermind-ai-skill": {
    "name": "PartnerMind AI",
    "category": "Strategy",
    "icon": "🤝",
    "description": "A thinking and execution partner for goals, decisions, creative exploration, and meaningful progress."
  },
  "iconicminds-ai-skill": {
    "name": "IconicMinds AI",
    "category": "Strategy",
    "icon": "💡",
    "description": "Explore evidence-grounded perspectives inspired by influential thinkers and compare their frameworks."
  },
  "salespilot-ai-skill": {
    "name": "SalesPilot AI",
    "category": "Business",
    "icon": "📈",
    "description": "Improve ethical B2B sales through prospect research, outreach, discovery, qualification, and deal reviews."
  },
  "ecomgenius-ai-skill": {
    "name": "EcomGenius AI",
    "category": "Business",
    "icon": "🛍️",
    "description": "Build better e-commerce decisions with product research, store audits, conversion, and unit economics."
  },
  "englishcoach-ai-skill": {
    "name": "EnglishCoach AI",
    "category": "Writing & Language",
    "icon": "🎓",
    "description": "An adaptive English tutor for conversation, grammar, vocabulary, pronunciation, listening, and exam practice."
  }
};

async function get(url) {
  const response = await fetch(url, { headers });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error('GitHub API request failed (' + response.status + '): ' + url);
  return response.json();
}
function cleanReadme(readme) {
  if (!readme) return '';
  const lines = readme.replace(/\r/g, '').split('\n');
  const paragraph = [];
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || /^#/.test(line) || /^!\[/.test(line) || /^\[!\[/.test(line) || /^<div/i.test(line) || /^\x60{3}/.test(line) || /^\|/.test(line) || /^[-*]\s/.test(line)) {
      if (paragraph.length) break;
      continue;
    }
    if (/^\[.*\]\(.*\)$/.test(line) || /^https?:\/\//.test(line)) continue;
    paragraph.push(line.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*_>#]/g, ''));
    if (paragraph.join(' ').length > 260) break;
  }
  return paragraph.join(' ').replace(/\s+/g, ' ').trim().slice(0, 260);
}
function inferCategory(repo) {
  const text = ((repo.topics || []).join(' ') + ' ' + repo.name + ' ' + (repo.description || '')).toLowerCase();
  const rules = [
    ['Automation', /automat|workflow|agent/], ['Development', /code|develop|program|software|devops/],
    ['Research', /research|science|academic/], ['Content Creation', /youtube|video|content|social|creator|media/],
    ['Writing & Language', /english|language|writer|writing|translat/], ['Business', /sales|ecom|commerce|business|market|finance/],
    ['Productivity', /prompt|productiv|token|efficien/], ['Strategy', /partner|mind|strategy|decision/]
  ];
  for (const [category, pattern] of rules) if (pattern.test(text)) return category;
  return 'AI Skills';
}
function inferIcon(category) {
  return ({Automation:'⚙️',Development:'⌘',Research:'🔎','Content Creation':'🎬','Writing & Language':'🌍',Business:'📈',Productivity:'⚡',Strategy:'💡'})[category] || '🧠';
}
async function main() {
  const repositories = await get(api + '/users/' + owner + '/repos?type=public&sort=created&direction=desc&per_page=100');
  if (!Array.isArray(repositories)) throw new Error('Could not retrieve public repositories.');
  const candidates = repositories.filter(repo => !repo.fork && !repo.archived && repo.name !== owner + '.github.io');
  const results = [];
  for (let i = 0; i < candidates.length; i += 5) {
    const batch = candidates.slice(i, i + 5);
    const checked = await Promise.all(batch.map(async repo => {
      const skillFile = await get(api + '/repos/' + owner + '/' + repo.name + '/contents/SKILL.md');
      if (!skillFile) return null;
      const custom = featured[repo.name];
      let description = custom?.description || repo.description || '';
      if (!description) {
        const readme = await fetch('https://raw.githubusercontent.com/' + owner + '/' + repo.name + '/' + repo.default_branch + '/README.md');
        if (readme.ok) description = cleanReadme(await readme.text());
      }
      const category = custom?.category || inferCategory(repo);
      return {
        name: custom?.name || repo.name.replace(/-ai-skill$/i, '').replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
        category, icon: custom?.icon || inferIcon(category),
        description: description || 'An open-source AI skill. Open the repository to explore its capabilities and instructions.',
        url: repo.html_url, slug: repo.name, updatedAt: repo.updated_at
      };
    }));
    results.push(...checked.filter(Boolean));
  }
  results.sort((a,b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  await fs.writeFile('skills.json', JSON.stringify(results, null, 2) + '\n');
  console.log('Updated skills.json with ' + results.length + ' public repositories containing a root SKILL.md.');
}
main().catch(error => { console.error(error); process.exitCode = 1; });
