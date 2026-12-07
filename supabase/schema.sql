-- ====================================================================
-- SUPABASE DATABASE SCHEMA FOR MAHMUD HASAN RATUL'S PORTFOLIO (V2)
-- Authoritative schema — run in Supabase SQL Editor:
-- https://supabase.com/dashboard/project/_/sql
-- ====================================================================

-- 1. PERSON INFO TABLE (Profile, Bio, Social Links)
CREATE TABLE IF NOT EXISTS public.person_info (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL DEFAULT 'Mahmud Hasan Ratul',
  title TEXT DEFAULT 'Full-Stack Developer & AI Automation Engineer',
  role TEXT DEFAULT 'Full-Stack Developer & AI Automation Engineer',
  tagline TEXT DEFAULT 'Building high-performance web systems, autonomous AI automation pipelines, and enterprise RAG document intelligence platforms.',
  aboutHeadline TEXT DEFAULT 'Architecting high-performance web systems and autonomous AI workflows.',
  status TEXT DEFAULT 'Available for Roles',
  about TEXT DEFAULT 'I specialize in architecting high-throughput full-stack web applications and low-latency Edge AI hardware systems.',
  bio TEXT DEFAULT 'Full-Stack Software Engineer & Edge AI Researcher specializing in Next.js, React, Node.js, C++, and PyTorch.',
  skills TEXT[] DEFAULT ARRAY['Next.js 14', 'React', 'TypeScript', 'Python', 'LangChain & RAG', 'Edge AI / TinyML', 'Tailwind CSS'],
  email TEXT DEFAULT 'mhratul.dev@gmail.com',
  location TEXT DEFAULT 'Savar, Dhaka, Bangladesh',
  avatar TEXT DEFAULT '/images/profile/Profile Pic Without BG.png',
  resumeUrl TEXT DEFAULT '/Mahmud_Hasan_Ratul_CV.pdf',
  github TEXT DEFAULT 'https://github.com/Ratul-NotFound',
  linkedin TEXT DEFAULT 'https://www.linkedin.com/in/mahmud-hasan-ratul',
  twitter TEXT DEFAULT 'https://twitter.com/ratul_dev',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. PROJECTS TABLE (Featured Projects Showcase & Multi-Image Gallery)
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Full-Stack Web App',
  status TEXT DEFAULT 'LIVE DEMO',
  description TEXT NOT NULL,
  longDesc TEXT,
  tech TEXT DEFAULT 'Next.js 14, React, Node.js, PostgreSQL',
  githubUrl TEXT DEFAULT 'https://github.com/Ratul-NotFound',
  liveUrl TEXT DEFAULT '',
  image TEXT DEFAULT '/tech1.jpg',
  gallery TEXT DEFAULT '/tech1.jpg\n/tech2.JPG',
  metrics TEXT DEFAULT '95+ Lighthouse Score | 120ms Latency',
  time TEXT DEFAULT 'Q3 2024',
  featured BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. WORK EXPERIENCES TABLE
CREATE TABLE IF NOT EXISTS public.experiences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role TEXT NOT NULL,
  organization TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Internship',
  type TEXT DEFAULT 'Internship',
  period TEXT NOT NULL DEFAULT '2023 - Present',
  startYear TEXT DEFAULT '2023',
  endYear TEXT DEFAULT 'Present',
  logo TEXT DEFAULT '/tech1.jpg',
  description TEXT DEFAULT '',
  bullets TEXT DEFAULT 'Delivered 15+ production apps using Next.js and PostgreSQL.\nOptimized frontend performance achieving 95+ Lighthouse scores.',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. EXTRACURRICULAR & LEADERSHIP ACTIVITIES TABLE (With Photo Albums)
CREATE TABLE IF NOT EXISTS public.activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'University Events',
  role TEXT NOT NULL DEFAULT 'Executive Member & Lead Organizer',
  year TEXT DEFAULT '2023 - Present',
  impact TEXT DEFAULT '500+ Donors Registered • 12 On-Campus Drives',
  stat TEXT DEFAULT '500+ Donors',
  tag TEXT DEFAULT 'Campus Leadership',
  img TEXT DEFAULT '/cpc1.jpg',
  gallery TEXT DEFAULT '/cpc1.jpg\n/tech2.JPG',
  "desc" TEXT DEFAULT 'Summary of event operations, leadership responsibilities, and key community milestones.',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. TECH ARSENAL / SKILLS TABLE
CREATE TABLE IF NOT EXISTS public.tech_skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'frontend',
  level TEXT DEFAULT 'Expert',
  proficiency INT DEFAULT 90,
  icon TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. HERO TELEMETRY STATS TABLE
CREATE TABLE IF NOT EXISTS public.stats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  label TEXT NOT NULL,
  value TEXT NOT NULL,
  description TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. EDUCATION HISTORY TABLE
CREATE TABLE IF NOT EXISTS public.education (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  degree TEXT NOT NULL DEFAULT 'B.Sc. in Computer Science & Engineering',
  institution TEXT NOT NULL DEFAULT 'Daffodil International University (DIU)',
  period TEXT DEFAULT '2021 - Present',
  cgpa TEXT DEFAULT '3.85 / 4.00',
  details TEXT DEFAULT 'Specializing in Intelligent Systems & High-Performance Web Architectures.',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. RESEARCH PAPERS TABLE
CREATE TABLE IF NOT EXISTS public.research_papers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  domain TEXT DEFAULT 'AgriTech & Environment',
  mlTech TEXT DEFAULT 'TinyML / Signal Processing',
  venue TEXT DEFAULT 'IEEE Edge AI (2024)',
  year TEXT DEFAULT '2024',
  hardware TEXT DEFAULT 'ESP32-S3 / Cortex-M4',
  metrics TEXT DEFAULT '94.2% Accuracy • 32KB RAM',
  abstract TEXT NOT NULL,
  pdfUrl TEXT DEFAULT '',
  doi TEXT DEFAULT '10.1109/IEEE.2024.1042',
  citation TEXT DEFAULT 'Ratul, M. H. et al. (2024).',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. MESSAGES INBOX TABLE (Contact Form Submissions)
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ====================================================================
-- IDEMPOTENT COLUMN MIGRATIONS FOR EXISTING DATABASES
-- Ensures legacy tables receive newly added fields without data loss.
-- ====================================================================
ALTER TABLE public.person_info ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'Full-Stack Developer & AI Automation Engineer';
ALTER TABLE public.person_info ADD COLUMN IF NOT EXISTS aboutheadline TEXT DEFAULT 'Architecting high-performance web systems and autonomous AI workflows.';
ALTER TABLE public.person_info ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'Available for Roles';
ALTER TABLE public.person_info ADD COLUMN IF NOT EXISTS skills TEXT[] DEFAULT ARRAY['Next.js 14', 'React', 'TypeScript', 'Python', 'LangChain & RAG', 'Edge AI / TinyML', 'Tailwind CSS'];
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'LIVE DEMO';
ALTER TABLE public.experiences ADD COLUMN IF NOT EXISTS type TEXT DEFAULT 'Internship';
ALTER TABLE public.experiences ADD COLUMN IF NOT EXISTS description TEXT DEFAULT '';
ALTER TABLE public.tech_skills ADD COLUMN IF NOT EXISTS icon TEXT DEFAULT '';
ALTER TABLE public.stats ADD COLUMN IF NOT EXISTS description TEXT DEFAULT '';
ALTER TABLE public.research_papers ADD COLUMN IF NOT EXISTS hardware TEXT DEFAULT 'ESP32-S3 / Cortex-M4';
ALTER TABLE public.research_papers ADD COLUMN IF NOT EXISTS metrics TEXT DEFAULT '94.2% Accuracy • 32KB RAM';

-- ====================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES (Least Privilege)
-- Public read-only for portfolio content; Public insert-only for messages;
-- Authenticated admin-only writes/deletes and inbox reads.
-- ====================================================================
ALTER TABLE public.person_info ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tech_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.research_papers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- Drop any legacy or previously applied policies on all portfolio tables
DO $$
DECLARE pol RECORD;
BEGIN
  FOR pol IN
    SELECT schemaname, tablename, policyname
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename IN (
        'person_info', 'projects', 'experiences', 'activities',
        'tech_skills', 'stats', 'education', 'research_papers', 'messages'
      )
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I', pol.policyname, pol.schemaname, pol.tablename);
  END LOOP;
END $$;

-- Public Read Policies (Content Tables)
CREATE POLICY "Public Read person_info" ON public.person_info FOR SELECT USING (true);
CREATE POLICY "Public Read projects" ON public.projects FOR SELECT USING (true);
CREATE POLICY "Public Read experiences" ON public.experiences FOR SELECT USING (true);
CREATE POLICY "Public Read activities" ON public.activities FOR SELECT USING (true);
CREATE POLICY "Public Read tech_skills" ON public.tech_skills FOR SELECT USING (true);
CREATE POLICY "Public Read stats" ON public.stats FOR SELECT USING (true);
CREATE POLICY "Public Read education" ON public.education FOR SELECT USING (true);
CREATE POLICY "Public Read research_papers" ON public.research_papers FOR SELECT USING (true);

-- Authenticated Write Policies (Content Tables)
CREATE POLICY "Auth Write person_info" ON public.person_info FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Auth Write projects" ON public.projects FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Auth Write experiences" ON public.experiences FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Auth Write activities" ON public.activities FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Auth Write tech_skills" ON public.tech_skills FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Auth Write stats" ON public.stats FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Auth Write education" ON public.education FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Auth Write research_papers" ON public.research_papers FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Messages Inbox: Anyone can submit (INSERT), ONLY authenticated admin can SELECT/UPDATE/DELETE
CREATE POLICY "Public Submit Messages" ON public.messages FOR INSERT WITH CHECK (true);
CREATE POLICY "Auth Manage Messages" ON public.messages FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- ====================================================================
-- STORAGE BUCKET (Public read; Authenticated uploads/deletes)
-- ====================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('portfolio-images', 'portfolio-images', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "Public Read Portfolio Images" ON storage.objects;
DROP POLICY IF EXISTS "Public Upload Portfolio Images" ON storage.objects;
DROP POLICY IF EXISTS "Public Update Portfolio Images" ON storage.objects;
DROP POLICY IF EXISTS "Public Delete Portfolio Images" ON storage.objects;
DROP POLICY IF EXISTS "Auth Upload Portfolio Images" ON storage.objects;
DROP POLICY IF EXISTS "Auth Update Portfolio Images" ON storage.objects;
DROP POLICY IF EXISTS "Auth Delete Portfolio Images" ON storage.objects;

CREATE POLICY "Public Read Portfolio Images" ON storage.objects FOR SELECT USING (bucket_id = 'portfolio-images');
CREATE POLICY "Auth Upload Portfolio Images" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'portfolio-images');
CREATE POLICY "Auth Update Portfolio Images" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'portfolio-images');
CREATE POLICY "Auth Delete Portfolio Images" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'portfolio-images');
