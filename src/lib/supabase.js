import * as fallbackData from '../data/portfolio';

const rawSupabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '')
  .trim()
  .replace(/\/rest\/v1\/?$/i, '')
  .replace(/\/+$/, '');
const rawAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const rawPublishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

const cleanEnvKey = (val) => {
  if (!val) return '';
  const trimmed = val.trim();
  if (
    !trimmed ||
    trimmed.includes('your-supabase-anon-key') ||
    trimmed.includes('your-supabase-publishable-key')
  ) {
    return '';
  }
  return trimmed;
};

const supabaseUrl = rawSupabaseUrl;
const supabaseAnonKey = cleanEnvKey(rawAnonKey) || cleanEnvKey(rawPublishableKey);

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
  supabaseAnonKey &&
  !supabaseUrl.includes('your-supabase-project')
);

let supabaseInstance = null;
let supabaseInitPromise = null;

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isUuid = (id) => typeof id === 'string' && UUID_REGEX.test(id);

export async function getSupabaseClient() {
  if (!isSupabaseConfigured) return null;
  if (supabaseInstance) return supabaseInstance;
  if (supabaseInitPromise) return supabaseInitPromise;

  supabaseInitPromise = (async () => {
    try {
      const { createClient } = await import('@supabase/supabase-js');
      const isBrowser = typeof window !== 'undefined';
      const hasNativeWs = typeof WebSocket !== 'undefined';
      supabaseInstance = createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
          persistSession: isBrowser,
          autoRefreshToken: isBrowser,
        },
        ...(!hasNativeWs ? { realtime: { transport: function NoopTransport() {} } } : {}),
      });
      return supabaseInstance;
    } catch (error) {
      console.warn('Failed to initialize Supabase client:', error);
      return null;
    } finally {
      supabaseInitPromise = null;
    }
  })();

  return supabaseInitPromise;
}

// LocalStorage helpers
function getLocalCache(key, defaultValue) {
  if (typeof window === 'undefined') return defaultValue;
  try {
    const item = localStorage.getItem(`portfolio_${key}`);
    return item ? JSON.parse(item) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function setLocalCache(key, value) {
  if (typeof window === 'undefined') return false;
  try {
    localStorage.setItem(`portfolio_${key}`, JSON.stringify(value));
    return true;
  } catch (e) {
    console.warn('LocalStorage write error:', e);
    return false;
  }
}

// Ensure fallback items without IDs have deterministic IDs for local editing/deleting
function ensureStableIds(items = [], prefix = 'item') {
  return items.map((item, idx) => (item?.id ? item : { id: `${prefix}-${idx + 1}`, ...item }));
}

// Split stored multiline strings (supports real newlines and legacy escaped "\\n")
function splitMultiline(value) {
  if (Array.isArray(value)) {
    return value.map((s) => String(s || '').trim()).filter(Boolean);
  }
  if (typeof value === 'string') {
    return value.split(/\r?\n|\\n/).map((s) => s.trim()).filter(Boolean);
  }
  return [];
}

// ====================================================================
// DATA NORMALIZERS (DB -> Frontend)
// ====================================================================

function normalizePersonInfo(p) {
  if (!p) return fallbackData.personInfo;
  const rawAvatar = p.avatar || p.avatar_url || fallbackData.personInfo.avatar;
  const rawResume = p.resumeurl || p.resumeUrl || p.resume_url || fallbackData.personInfo.resumeUrl;
  return {
    ...p,
    title: p.title || p.role || fallbackData.personInfo.title,
    role: p.role || p.title || fallbackData.personInfo.title,
    about: p.about || p.bio || fallbackData.personInfo.about,
    bio: p.bio || p.about || fallbackData.personInfo.bio,
    aboutHeadline: p.aboutHeadline || p.aboutheadline || fallbackData.personInfo.aboutHeadline || 'Architecting high-performance web systems and autonomous AI workflows.',
    status: p.status || p.availability || fallbackData.personInfo.status || 'Available for Roles',
    skills: Array.isArray(p.skills)
      ? p.skills
      : (typeof p.skills === 'string'
        ? p.skills.split(',').map((s) => s.trim()).filter(Boolean)
        : (fallbackData.personInfo.skills || ['Next.js 14', 'React', 'TypeScript', 'Python', 'LangChain & RAG', 'Edge AI / TinyML', 'Tailwind CSS'])),
    avatar: rawAvatar === '/images/profile/pp2.png' ? '/images/profile/Profile Pic Without BG.png' : rawAvatar,
    resumeUrl: rawResume === '/arcipta.pdf' ? '/Mahmud_Hasan_Ratul_CV.pdf' : rawResume,
    github: p.github || p.github_url || fallbackData.personInfo.github,
    linkedin: p.linkedin || p.linkedin_url || fallbackData.personInfo.linkedin,
    twitter: p.twitter || p.twitter_url || fallbackData.personInfo.twitter,
  };
}

function normalizeProject(p) {
  if (!p) return p;
  const techRaw = p.tech || p.tags;
  const techArr = Array.isArray(techRaw)
    ? techRaw.map((s) => String(s || '').trim()).filter(Boolean)
    : typeof techRaw === 'string'
    ? techRaw.split(',').map((s) => s.trim()).filter(Boolean)
    : [];

  const galleryArr = splitMultiline(p.gallery);
  const desc = (p.description || '').trim();
  const longDesc = (p.longdesc || p.longDesc || desc || '').trim();

  return {
    ...p,
    description: desc,
    tech: techArr,
    gallery: galleryArr.length > 0 ? galleryArr : (p.image ? [p.image] : []),
    longDesc,
    githubUrl: (p.githuburl || p.githubUrl || p.github_url || p.github || '').trim(),
    liveUrl: (p.liveurl || p.liveUrl || p.live_url || p.demo || '').trim(),
  };
}

function normalizeExperience(exp) {
  if (!exp) return exp;
  const bulletsArr = splitMultiline(exp.bullets);

  return {
    ...exp,
    bullets: bulletsArr,
    description: (exp.description || '').trim(),
    startYear: exp.startyear || exp.startYear || '2023',
    endYear: exp.endyear || exp.endYear || 'Present',
  };
}

function normalizeActivity(act) {
  if (!act) return act;
  const parsedGallery = splitMultiline(act.gallery);
  const galleryArr = parsedGallery.length > 0 ? parsedGallery : (act.img ? [act.img] : []);
  const desc = (act.desc || act.description || '').trim();

  return {
    ...act,
    gallery: galleryArr,
    images: galleryArr,
    desc,
    description: desc,
  };
}

function normalizeResearch(r) {
  if (!r) return r;
  return {
    ...r,
    abstract: (r.abstract || '').trim(),
    mlTech: (r.mltech || r.mlTech || '').trim(),
    pdfUrl: (r.pdfurl || r.pdfUrl || r.link || '').trim(),
    venue: (r.venue || r.journal || '').trim(),
    hardware: (r.hardware || '').trim(),
    metrics: (r.metrics || '').trim(),
  };
}

// ====================================================================
// MAIN PORTFOLIO DATA FETCHER
// ====================================================================

export async function getPortfolioData() {
  const supabase = await getSupabaseClient();

  if (!supabase) {
    return {
      personInfo: normalizePersonInfo(getLocalCache('personInfo', fallbackData.personInfo)),
      stats: ensureStableIds(getLocalCache('stats', fallbackData.stats), 'stat'),
      techCategories: fallbackData.techCategories,
      techSkills: ensureStableIds(getLocalCache('techSkills', fallbackData.techSkills), 'skill'),
      projects: getLocalCache('projects', fallbackData.projects).map(normalizeProject),
      researchPapers: getLocalCache('researchPapers', fallbackData.researchPapers).map(normalizeResearch),
      experiences: getLocalCache('experiences', fallbackData.experiences).map(normalizeExperience),
      activities: getLocalCache('activities', fallbackData.activities).map(normalizeActivity),
      education: ensureStableIds(getLocalCache('education', fallbackData.education), 'edu'),
      isLiveSupabase: false
    };
  }

  try {
    const [
      personRes,
      projectsRes,
      skillsRes,
      researchRes,
      experiencesRes,
      activitiesRes,
      statsRes,
      educationRes
    ] = await Promise.all([
      supabase.from('person_info').select('*').order('updated_at', { ascending: false }).limit(1).maybeSingle(),
      supabase.from('projects').select('*').order('created_at', { ascending: false }),
      supabase.from('tech_skills').select('*'),
      supabase.from('research_papers').select('*'),
      supabase.from('experiences').select('*').order('created_at', { ascending: false }),
      supabase.from('activities').select('*').order('created_at', { ascending: false }),
      supabase.from('stats').select('*'),
      supabase.from('education').select('*')
    ]);

    const errors = [
      personRes.error, projectsRes.error, skillsRes.error, researchRes.error,
      experiencesRes.error, activitiesRes.error, statsRes.error, educationRes.error
    ].filter(Boolean);

    if (errors.length > 0) {
      console.warn('Supabase partial query warnings:', errors.map((e) => e.message));
    }

    return {
      personInfo: normalizePersonInfo(personRes.data),
      stats: (statsRes.data && statsRes.data.length > 0) ? statsRes.data : ensureStableIds(fallbackData.stats, 'stat'),
      techCategories: fallbackData.techCategories,
      techSkills: (skillsRes.data && skillsRes.data.length > 0) ? skillsRes.data : ensureStableIds(fallbackData.techSkills, 'skill'),
      projects: (projectsRes.data && projectsRes.data.length > 0) ? projectsRes.data.map(normalizeProject) : fallbackData.projects,
      researchPapers: (researchRes.data && researchRes.data.length > 0) ? researchRes.data.map(normalizeResearch) : fallbackData.researchPapers,
      experiences: (experiencesRes.data && experiencesRes.data.length > 0) ? experiencesRes.data.map(normalizeExperience) : fallbackData.experiences,
      activities: (activitiesRes.data && activitiesRes.data.length > 0) ? activitiesRes.data.map(normalizeActivity) : fallbackData.activities,
      education: (educationRes.data && educationRes.data.length > 0) ? educationRes.data : ensureStableIds(fallbackData.education, 'edu'),
      isLiveSupabase: errors.length === 0
    };
  } catch (error) {
    console.warn('Supabase fetch failed, utilizing local fallback:', error);
    return {
      personInfo: normalizePersonInfo(getLocalCache('personInfo', fallbackData.personInfo)),
      stats: ensureStableIds(getLocalCache('stats', fallbackData.stats), 'stat'),
      techCategories: fallbackData.techCategories,
      techSkills: ensureStableIds(getLocalCache('techSkills', fallbackData.techSkills), 'skill'),
      projects: getLocalCache('projects', fallbackData.projects).map(normalizeProject),
      researchPapers: getLocalCache('researchPapers', fallbackData.researchPapers).map(normalizeResearch),
      experiences: getLocalCache('experiences', fallbackData.experiences).map(normalizeExperience),
      activities: getLocalCache('activities', fallbackData.activities).map(normalizeActivity),
      education: ensureStableIds(getLocalCache('education', fallbackData.education), 'edu'),
      isLiveSupabase: false
    };
  }
}

// ====================================================================
// ADMIN PORTAL CRUD HELPERS
// ====================================================================

function upsertLocalItem(key, fallbackList, prefix, itemData) {
  const currentList = ensureStableIds(getLocalCache(key, fallbackList), prefix);
  let updated;
  if (itemData.id && currentList.some((i) => i.id === itemData.id)) {
    updated = currentList.map((i) => (i.id === itemData.id ? { ...i, ...itemData } : i));
  } else {
    const newItem = { ...itemData, id: itemData.id || `${prefix}-${Date.now()}` };
    updated = [newItem, ...currentList];
  }
  const ok = setLocalCache(key, updated);
  return ok
    ? { data: itemData, success: true, isLocal: true }
    : { error: 'Browser storage quota exceeded. Try smaller images.', success: false };
}

function deleteLocalItem(key, fallbackList, prefix, id) {
  const currentList = ensureStableIds(getLocalCache(key, fallbackList), prefix);
  const updated = currentList.filter((i) => i.id !== id);
  setLocalCache(key, updated);
  return { success: true, isLocal: true };
}

/** Save or Update Person Info */
export async function savePersonInfo(infoData) {
  const supabase = await getSupabaseClient();
  const payload = {
    name: infoData.name || 'Mahmud Hasan Ratul',
    title: infoData.title || infoData.role || 'Full-Stack Developer & AI Automation Engineer',
    role: infoData.role || infoData.title || 'Full-Stack Developer & AI Automation Engineer',
    tagline: infoData.tagline || '',
    aboutheadline: infoData.aboutHeadline || infoData.aboutheadline || '',
    status: infoData.status || infoData.availability || 'Available for Roles',
    about: infoData.about || infoData.bio || '',
    bio: infoData.bio || infoData.about || '',
    email: infoData.email || '',
    location: infoData.location || '',
    skills: Array.isArray(infoData.skills)
      ? infoData.skills
      : (typeof infoData.skills === 'string' ? infoData.skills.split(',').map((s) => s.trim()).filter(Boolean) : []),
    avatar: infoData.avatar || infoData.avatar_url || '',
    resumeurl: infoData.resumeUrl || infoData.resumeurl || infoData.resume_url || '',
    github: infoData.github || infoData.github_url || '',
    linkedin: infoData.linkedin || infoData.linkedin_url || '',
    twitter: infoData.twitter || infoData.twitter_url || '',
    updated_at: new Date().toISOString()
  };

  if (!supabase) {
    const ok = setLocalCache('personInfo', payload);
    return ok ? { data: payload, success: true, isLocal: true } : { error: 'Local storage quota exceeded.', success: false };
  }

  try {
    const { data: existing, error: fetchErr } = await supabase.from('person_info').select('id').order('updated_at', { ascending: false }).limit(1).maybeSingle();
    if (fetchErr) throw fetchErr;
    if (existing?.id) {
      const { data, error } = await supabase.from('person_info').update(payload).eq('id', existing.id).select();
      if (error) throw error;
      return { data, success: true };
    } else {
      const { data, error } = await supabase.from('person_info').insert([payload]).select();
      if (error) throw error;
      return { data, success: true };
    }
  } catch (err) {
    console.error('savePersonInfo error:', err);
    return { error: err.message || 'Database update failed', success: false };
  }
}

/** Create or Update Project */
export async function saveProject(projectData) {
  const supabase = await getSupabaseClient();
  const payload = {
    title: projectData.title || '',
    category: projectData.category || 'Full-Stack Web App',
    status: projectData.status || 'LIVE DEMO',
    description: projectData.description || '',
    longdesc: projectData.longDesc || projectData.longdesc || projectData.description || '',
    tech: Array.isArray(projectData.tech) ? projectData.tech.join(', ') : (projectData.tech || ''),
    githuburl: projectData.githubUrl || projectData.githuburl || projectData.github_url || '',
    liveurl: projectData.liveUrl || projectData.liveurl || projectData.live_url || '',
    image: projectData.image || '',
    gallery: Array.isArray(projectData.gallery) ? projectData.gallery.join('\n') : (projectData.gallery || projectData.image || ''),
    metrics: projectData.metrics || '',
    time: projectData.time || '2024',
    featured: Boolean(projectData.featured)
  };

  if (!supabase) {
    return upsertLocalItem('projects', fallbackData.projects, 'proj', { ...projectData, ...payload });
  }

  try {
    if (isUuid(projectData.id)) {
      const { data, error } = await supabase.from('projects').update(payload).eq('id', projectData.id).select();
      if (error) throw error;
      return { data, success: true };
    } else {
      const { data, error } = await supabase.from('projects').insert([payload]).select();
      if (error) throw error;
      return { data, success: true };
    }
  } catch (err) {
    console.error('saveProject error:', err);
    return { error: err.message || 'Failed to save project', success: false };
  }
}

/** Delete Project */
export async function deleteProject(id) {
  const supabase = await getSupabaseClient();
  if (!supabase) {
    return deleteLocalItem('projects', fallbackData.projects, 'proj', id);
  }
  if (!isUuid(id)) {
    return deleteLocalItem('projects', fallbackData.projects, 'proj', id);
  }

  try {
    const { data, error } = await supabase.from('projects').delete().eq('id', id);
    if (error) throw error;
    return { data, success: true };
  } catch (err) {
    console.error('deleteProject error:', err);
    return { error: err.message, success: false };
  }
}

/** Create or Update Experience */
export async function saveExperience(expData) {
  const supabase = await getSupabaseClient();
  const payload = {
    role: expData.role || '',
    organization: expData.organization || expData.company || '',
    category: expData.category || 'Internship',
    type: expData.type || expData.category || 'Internship',
    period: expData.period || '2023 - Present',
    startyear: expData.startYear || expData.startyear || '2023',
    endyear: expData.endYear || expData.endyear || 'Present',
    logo: expData.logo || '',
    description: expData.description || '',
    bullets: Array.isArray(expData.bullets) ? expData.bullets.join('\n') : (expData.bullets || '')
  };

  if (!supabase) {
    return upsertLocalItem('experiences', fallbackData.experiences, 'exp', { ...expData, ...payload });
  }

  try {
    if (isUuid(expData.id)) {
      const { data, error } = await supabase.from('experiences').update(payload).eq('id', expData.id).select();
      if (error) throw error;
      return { data, success: true };
    } else {
      const { data, error } = await supabase.from('experiences').insert([payload]).select();
      if (error) throw error;
      return { data, success: true };
    }
  } catch (err) {
    console.error('saveExperience error:', err);
    return { error: err.message || 'Failed to save experience', success: false };
  }
}

/** Delete Experience */
export async function deleteExperience(id) {
  const supabase = await getSupabaseClient();
  if (!supabase || !isUuid(id)) {
    return deleteLocalItem('experiences', fallbackData.experiences, 'exp', id);
  }

  try {
    const { data, error } = await supabase.from('experiences').delete().eq('id', id);
    if (error) throw error;
    return { data, success: true };
  } catch (err) {
    return { error: err.message, success: false };
  }
}

/** Create or Update Campus Activity */
export async function saveActivity(actData) {
  const supabase = await getSupabaseClient();
  const galleryVal = Array.isArray(actData.gallery)
    ? actData.gallery.join('\n')
    : (actData.gallery || actData.img || '');

  const payload = {
    title: actData.title || '',
    category: actData.category || 'University Events',
    role: actData.role || 'Organizer',
    year: actData.year || '2023 - Present',
    impact: actData.impact || '',
    stat: actData.stat || '',
    tag: actData.tag || 'Campus Leadership',
    img: actData.img || (Array.isArray(actData.gallery) && actData.gallery[0] ? actData.gallery[0] : '/cpc1.jpg'),
    gallery: galleryVal,
    desc: actData.desc || actData.description || ''
  };

  if (!supabase) {
    return upsertLocalItem('activities', fallbackData.activities, 'act', { ...actData, ...payload });
  }

  try {
    if (isUuid(actData.id)) {
      const { data, error } = await supabase.from('activities').update(payload).eq('id', actData.id).select();
      if (error) throw error;
      return { data, success: true };
    } else {
      const { data, error } = await supabase.from('activities').insert([payload]).select();
      if (error) throw error;
      return { data, success: true };
    }
  } catch (err) {
    console.error('saveActivity error:', err);
    return { error: err.message || 'Failed to save activity', success: false };
  }
}

/** Delete Campus Activity */
export async function deleteActivity(id) {
  const supabase = await getSupabaseClient();
  if (!supabase || !isUuid(id)) {
    return deleteLocalItem('activities', fallbackData.activities, 'act', id);
  }

  try {
    const { data, error } = await supabase.from('activities').delete().eq('id', id);
    if (error) throw error;
    return { data, success: true };
  } catch (err) {
    return { error: err.message, success: false };
  }
}

/** Create or Update Tech Skill */
export async function saveTechSkill(skillData) {
  const supabase = await getSupabaseClient();
  const payload = {
    name: skillData.name || '',
    category: skillData.category || 'frontend',
    level: skillData.level || 'Expert',
    proficiency: parseInt(skillData.proficiency, 10) || 90,
    icon: skillData.icon || ''
  };

  if (!supabase) {
    return upsertLocalItem('techSkills', fallbackData.techSkills, 'skill', { ...skillData, ...payload });
  }

  try {
    if (isUuid(skillData.id)) {
      const { data, error } = await supabase.from('tech_skills').update(payload).eq('id', skillData.id).select();
      if (error) throw error;
      return { data, success: true };
    } else {
      const { data, error } = await supabase.from('tech_skills').insert([payload]).select();
      if (error) throw error;
      return { data, success: true };
    }
  } catch (err) {
    console.error('saveTechSkill error:', err);
    return { error: err.message || 'Failed to save skill', success: false };
  }
}

/** Delete Tech Skill */
export async function deleteTechSkill(id) {
  const supabase = await getSupabaseClient();
  if (!supabase || !isUuid(id)) {
    return deleteLocalItem('techSkills', fallbackData.techSkills, 'skill', id);
  }

  try {
    const { data, error } = await supabase.from('tech_skills').delete().eq('id', id);
    if (error) throw error;
    return { data, success: true };
  } catch (err) {
    return { error: err.message, success: false };
  }
}

/** Create or Update Stat */
export async function saveStat(statData) {
  const supabase = await getSupabaseClient();
  const payload = {
    label: statData.label || '',
    value: statData.value || '',
    description: statData.description || ''
  };

  if (!supabase) {
    return upsertLocalItem('stats', fallbackData.stats, 'stat', { ...statData, ...payload });
  }

  try {
    if (isUuid(statData.id)) {
      const { data, error } = await supabase.from('stats').update(payload).eq('id', statData.id).select();
      if (error) throw error;
      return { data, success: true };
    } else {
      const { data, error } = await supabase.from('stats').insert([payload]).select();
      if (error) throw error;
      return { data, success: true };
    }
  } catch (err) {
    console.error('saveStat error:', err);
    return { error: err.message || 'Failed to save stat', success: false };
  }
}

/** Delete Stat */
export async function deleteStat(id) {
  const supabase = await getSupabaseClient();
  if (!supabase || !isUuid(id)) {
    return deleteLocalItem('stats', fallbackData.stats, 'stat', id);
  }

  try {
    const { data, error } = await supabase.from('stats').delete().eq('id', id);
    if (error) throw error;
    return { data, success: true };
  } catch (err) {
    return { error: err.message, success: false };
  }
}

/** Create or Update Research Paper */
export async function saveResearch(researchData) {
  const supabase = await getSupabaseClient();
  const payload = {
    title: researchData.title || '',
    domain: researchData.domain || '',
    mltech: researchData.mlTech || researchData.mltech || '',
    venue: researchData.venue || researchData.journal || '',
    year: String(researchData.year || '2024'),
    hardware: researchData.hardware || '',
    metrics: researchData.metrics || '',
    abstract: researchData.abstract || '',
    pdfurl: researchData.pdfUrl || researchData.pdfurl || '',
    doi: researchData.doi || '',
    citation: researchData.citation || ''
  };

  if (!supabase) {
    return upsertLocalItem('researchPapers', fallbackData.researchPapers, 'paper', { ...researchData, ...payload });
  }

  try {
    if (isUuid(researchData.id)) {
      const { data, error } = await supabase.from('research_papers').update(payload).eq('id', researchData.id).select();
      if (error) throw error;
      return { data, success: true };
    } else {
      const { data, error } = await supabase.from('research_papers').insert([payload]).select();
      if (error) throw error;
      return { data, success: true };
    }
  } catch (err) {
    console.error('saveResearch error:', err);
    return { error: err.message || 'Failed to save paper', success: false };
  }
}

/** Delete Research Paper */
export async function deleteResearch(id) {
  const supabase = await getSupabaseClient();
  if (!supabase || !isUuid(id)) {
    return deleteLocalItem('researchPapers', fallbackData.researchPapers, 'paper', id);
  }

  try {
    const { data, error } = await supabase.from('research_papers').delete().eq('id', id);
    if (error) throw error;
    return { data, success: true };
  } catch (err) {
    return { error: err.message, success: false };
  }
}

/** Create or Update Education */
export async function saveEducation(eduData) {
  const supabase = await getSupabaseClient();
  const payload = {
    degree: eduData.degree || '',
    institution: eduData.institution || '',
    period: eduData.period || '2021 - Present',
    cgpa: eduData.cgpa || '',
    details: eduData.details || ''
  };

  if (!supabase) {
    return upsertLocalItem('education', fallbackData.education, 'edu', { ...eduData, ...payload });
  }

  try {
    if (isUuid(eduData.id)) {
      const { data, error } = await supabase.from('education').update(payload).eq('id', eduData.id).select();
      if (error) throw error;
      return { data, success: true };
    } else {
      const { data, error } = await supabase.from('education').insert([payload]).select();
      if (error) throw error;
      return { data, success: true };
    }
  } catch (err) {
    console.error('saveEducation error:', err);
    return { error: err.message || 'Failed to save education', success: false };
  }
}

/** Delete Education */
export async function deleteEducation(id) {
  const supabase = await getSupabaseClient();
  if (!supabase || !isUuid(id)) {
    return deleteLocalItem('education', fallbackData.education, 'edu', id);
  }

  try {
    const { data, error } = await supabase.from('education').delete().eq('id', id);
    if (error) throw error;
    return { data, success: true };
  } catch (err) {
    return { error: err.message, success: false };
  }
}

/** Submit Contact Form Message */
export async function submitContactMessage(msgData) {
  const supabase = await getSupabaseClient();
  const payload = {
    name: String(msgData.name || '').trim(),
    email: String(msgData.email || '').trim(),
    subject: String(msgData.subject || '').trim(),
    message: String(msgData.message || '').trim(),
    is_read: false
  };

  if (!supabase) {
    const currentMsgs = getLocalCache('messages', []);
    const newMsg = { id: `msg-${Date.now()}`, ...payload, created_at: new Date().toISOString() };
    setLocalCache('messages', [newMsg, ...currentMsgs]);
    return { success: true, isMock: true };
  }

  try {
    const { data, error } = await supabase.from('messages').insert([payload]).select();
    if (error) throw error;
    return { data, success: true };
  } catch (err) {
    console.error('submitContactMessage error:', err);
    return { error: err.message, success: false };
  }
}

/** Get Contact Messages for Admin Inbox */
export async function getContactMessages() {
  const supabase = await getSupabaseClient();
  if (!supabase) {
    return { data: getLocalCache('messages', []) };
  }

  try {
    const { data, error } = await supabase.from('messages').select('*').order('created_at', { ascending: false });
    return { data: data || [], error };
  } catch (err) {
    return { data: [], error: err.message };
  }
}

/** Delete Contact Message */
export async function deleteContactMessage(id) {
  const supabase = await getSupabaseClient();
  if (!supabase || !isUuid(id)) {
    return deleteLocalItem('messages', [], 'msg', id);
  }

  try {
    const { data, error } = await supabase.from('messages').delete().eq('id', id);
    if (error) throw error;
    return { data, success: true };
  } catch (err) {
    return { error: err.message, success: false };
  }
}

// ====================================================================
// STORAGE IMAGE & DOCUMENT UPLOADER
// ====================================================================

const MAX_LOCAL_FILE_BYTES = 1.5 * 1024 * 1024; // 1.5MB cap for base64 fallback
const MAX_REMOTE_FILE_BYTES = 5 * 1024 * 1024;  // 5MB cap for Supabase storage
const ALLOWED_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'webp', 'gif', 'svg', 'pdf']);

export async function uploadImageToSupabase(file) {
  if (!file || typeof file.name !== 'string') {
    return { url: null, error: 'No valid file selected.' };
  }

  const fileExt = (file.name.split('.').pop() || '').toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(fileExt)) {
    return { url: null, error: `Unsupported file type (.${fileExt}).` };
  }

  if (file.size > MAX_REMOTE_FILE_BYTES) {
    return { url: null, error: 'File exceeds maximum 5MB upload limit.' };
  }

  const readAsLocalDataUrl = () => {
    if (file.size > MAX_LOCAL_FILE_BYTES) {
      return Promise.resolve({ url: null, error: 'File too large (>1.5MB) for browser local storage.' });
    }
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve({ url: reader.result, isLocal: true });
      reader.onerror = () => resolve({ url: null, error: 'Failed to read file.' });
      reader.readAsDataURL(file);
    });
  };

  const supabase = await getSupabaseClient();
  if (!supabase) {
    return readAsLocalDataUrl();
  }

  try {
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
    const filePath = `uploads/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('portfolio-images')
      .upload(filePath, file, { cacheControl: '3600', upsert: true });

    if (uploadError) {
      return { url: null, error: uploadError.message || 'Storage upload failed.' };
    }

    const { data: { publicUrl } } = supabase.storage
      .from('portfolio-images')
      .getPublicUrl(filePath);

    return { url: publicUrl, isLocal: false };
  } catch (err) {
    return { url: null, error: err.message || 'Storage upload exception.' };
  }
}

// ====================================================================
// SUPABASE AUTHENTICATION
// ====================================================================

export async function signInAdmin(email, password) {
  const supabase = await getSupabaseClient();
  if (!supabase) {
    return { data: null, error: { message: 'Supabase is not configured' } };
  }
  return await supabase.auth.signInWithPassword({ email, password });
}

export async function signOutAdmin() {
  const supabase = await getSupabaseClient();
  if (!supabase) return { error: null };
  return await supabase.auth.signOut();
}

export async function getAdminSession() {
  const supabase = await getSupabaseClient();
  if (!supabase) return { session: null, user: null };
  const { data: { session }, error } = await supabase.auth.getSession();
  return { session, user: session?.user || null, error };
}

export async function onAdminAuthStateChange(callback) {
  const supabase = await getSupabaseClient();
  if (!supabase) return { unsubscribe: () => {} };
  const { data: { subscription } } = supabase.auth.onAuthStateChange(callback);
  return subscription;
}
