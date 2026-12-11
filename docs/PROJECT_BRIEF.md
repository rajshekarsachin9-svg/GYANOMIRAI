# MASTER DEVELOPMENT PROMPT — GYANOMIRAI

Act as a senior full-stack engineer, product designer, creative director, UI/UX architect and 3D web experience developer.

I want you to design and develop a complete, production-quality student career planning platform called **GYANOMIRAI**.

This is a semester-end engineering project, but I do NOT want it to look or function like a typical college project. I want the quality of a polished startup product, with a distinctive visual identity, sophisticated interactions, genuinely useful functionality and clean engineering architecture.

Do not build a generic SaaS dashboard. Think of this as a premium digital career exploration and planning experience.

---

# 1. BRAND IDENTITY

**Product:** GYANOMIRAI

**Name inspiration:**
- Gyan (ज्ञान) — Sanskrit for knowledge and wisdom.
- Mirai (未来) — Japanese for future.

**Brand interpretation:** Knowledge shaping the future.

**Tagline:** Your future, thoughtfully built.

**Brand personality:**
- Intelligent
- Futuristic
- Curious
- Sophisticated
- Student-friendly
- Minimal but expressive
- Trustworthy

The product should feel welcoming to students while maintaining a polished, premium technology aesthetic.

Do not overuse generic AI symbols, glowing brain illustrations, robot imagery or predictable technology stock graphics.

---

# 2. CORE PRODUCT OBJECTIVE

GYANOMIRAI is an AI-assisted career roadmap and skill-gap analysis platform.

Its purpose is to help students understand their current skills, explore career opportunities, identify what they lack for a chosen career and receive a personalized learning roadmap.

The platform must:

1. Collect student education, interests, skills and proficiency levels.
2. Provide a career explorer with at least 18 career paths.
3. Allow students to select their desired career.
4. Analyze their current skills against the requirements of that career.
5. Calculate a transparent skill-match score.
6. Identify missing and underdeveloped skills.
7. Generate a personalized, adaptive career roadmap.
8. Recommend curated, genuinely free learning resources.
9. Include practical projects and milestones.
10. Track learning progress.
11. Allow students to compare up to three careers.
12. Adapt the roadmap when students update their skills or weekly availability.

Important: Build a real functioning product. Do not create a collection of static UI screens pretending to be a working application.

---

# 3. VISUAL DIRECTION — AURORA × THERMAL GRADIENTS

This is one of the most important parts of the project.

I want a dynamic visual experience, not a stagnant website with a few gradient backgrounds.

The central visual language should be based on **THERMAL GRADIENTS**.

Use flowing, layered, organic gradients that resemble heat maps, aurora phenomena and atmospheric colour transitions.

The gradients should feel alive.

### Dynamic visual requirements

Implement:
- Animated thermal gradient backgrounds.
- Slowly shifting gradient positions.
- Organic radial gradient movement.
- Smooth colour transitions between sections.
- Subtle light trails and atmospheric effects.
- Layered translucent surfaces.
- Subtle depth and parallax.
- Interactive hover responses.
- Smooth transitions between pages.
- Responsive motion that adapts to different screen sizes.

Do not make every section move constantly. The animation should be elegant, intentional and controlled.

Avoid:
- Excessive neon.
- Constant distracting movement.
- Generic purple-gradient-everywhere design.
- Excessive glassmorphism.
- Cheap-looking glowing borders.
- Animation that reduces readability or performance.

Use CSS animations, gradients, SVG and lightweight WebGL where appropriate.

Prefer performant CSS-based effects for backgrounds. Use WebGL or Three.js only where the visual payoff justifies the complexity.

Respect `prefers-reduced-motion`.

---

# 4. COLOUR SYSTEM — MULTIPLE VISUAL WORLDS

I specifically do NOT want every page to use the same colour palette.

Different sections should have their own carefully designed colour identities while remaining recognizably part of GYANOMIRAI.

Use these three primary visual worlds.

### A. PALE SAGE × IVORY × MUTED FOREST SAGE

Use for:
- Student onboarding.
- Personal profile.
- Learning library.
- Selected informational pages.

Suggested palette:
- Pale ivory: #F4F1E7
- Soft sage: #DCE5D6
- Muted forest: #526B59
- Deep forest: #293F32
- Warm neutral: #B8B5A5

The result should feel calm, thoughtful, organic and editorial.

Use soft surfaces, elegant typography, subtle shadows and restrained thermal accents.

### B. GLACIER BLUE × NAVY × LEMON

Use for:
- Career explorer.
- Skill-gap analysis.
- Career comparison.
- Data-rich analytical pages.

Suggested palette:
- Glacier blue: #D9F0F5
- Ice blue: #A8DCE8
- Deep navy: #101E35
- Midnight navy: #091321
- Soft lemon: #E8F28A
- Muted blue: #789EB0

Use lemon as a small accent, not a dominant colour.

These sections should feel analytical, clear, intelligent and modern.

### C. AURORA / THERMAL GRADIENT WORLD

Use for:
- Landing page.
- Main dashboard.
- Roadmap experience.
- Loading and transition moments.
- Selected highlights and featured sections.

Suggested colours:
- Midnight: #080D1B
- Elevated navy: #111A2E
- Violet: #7C5CFC
- Cyan: #20D9E6
- Lavender: #A78BFA
- Soft mint: #8CE6C5

Create rich thermal gradients by blending these colours organically.

### Colour implementation rules

The three worlds must feel like parts of the same brand.

Create reusable design tokens and theme variables.

Do not randomly change colours between pages.

Make transitions between light and dark visual worlds feel intentional.

Maintain sufficient text contrast and accessibility.

Use a consistent typography system. Prefer Manrope or Inter for primary UI typography, with an elegant secondary typeface where appropriate.

---

# 5. 3D DESIGN — MAKE IT MEMORABLE

I want a few components to have genuine 3D depth and interaction.

Do not turn the entire website into a 3D experiment. Use 3D strategically.

### Components to consider

**1. Landing page hero**
- A floating abstract 3D object representing exploration, knowledge and future possibilities.
- Layered translucent forms.
- Thermal-gradient lighting.
- Subtle rotation or movement.
- Responds gently to pointer movement.

**2. Career cards**
- Slight 3D tilt on hover.
- Perspective depth.
- Smooth elevation.
- Subtle lighting changes.
- Distinct visual identity for different career categories.

**3. Roadmap visualization**
- A visually interesting progression path.
- Layered milestone nodes.
- Depth and connecting elements.
- Interactive milestone selection.

**4. Skill visualization**
- Elegant interactive skill bars, radial indicators or layered visualizations.
- Subtle depth.
- Clear and readable data representation.

**5. Selected dashboard elements**
- A few elevated 3D surfaces.
- Interactive floating elements.
- Subtle parallax.

Use React Three Fiber / Three.js if necessary, but only for selected components.

Use CSS 3D transforms for lighter interactions.

Avoid heavy 3D scenes that slow down the application, especially on mobile devices.

Every 3D element must have a purpose.

---

# 6. TECH STACK

Use the following stack unless there is a compelling technical reason to adjust it.

Frontend:
- React
- Vite
- JavaScript
- Tailwind CSS
- React Router
- Lucide React
- Framer Motion
- Recharts

3D:
- Three.js / React Three Fiber where justified.
- CSS transforms for lightweight depth effects.

Backend and database:
- Supabase
- Supabase Authentication
- PostgreSQL
- Supabase Row Level Security

Development:
- Git
- GitHub
- Modular and reusable components.

Do not introduce paid services or APIs as essential dependencies.

The application should work without a paid AI API.

The recommendation engine should be deterministic and transparent. It can be described as AI-assisted career planning, but do not falsely claim that a trained machine-learning model exists.

---

# 7. CAREER CATALOGUE — AT LEAST 18 CAREERS

Include these careers:

### Software Development
1. Software Developer
2. Frontend Developer
3. Backend Developer

### AI and Data
4. AI/ML Engineer
5. Data Analyst
6. Data Scientist

### Cloud and Cybersecurity
7. Cybersecurity Analyst
8. Cloud Engineer
9. DevOps Engineer

### Design and Product
10. UI/UX Designer
11. Product Manager
12. Business Analyst

### Business and Emerging Technology
13. Digital Marketing Specialist
14. Blockchain Developer
15. Business Intelligence Analyst

### Research and Engineering
16. Robotics Engineer
17. Computer Vision Engineer
18. NLP Engineer

Every career must have meaningful, individually curated information.

Each profile should include:
- Career overview.
- Typical responsibilities.
- Required skills.
- Target proficiency for each skill.
- Skill importance weights.
- Prerequisites.
- Learning phases.
- Practical projects.
- Estimated learning effort.
- Relevant learning resources.

Do not populate all careers with identical placeholder descriptions.

---

# 8. USER ONBOARDING AND PROFILE

Create an intuitive onboarding experience.

Collect:
- Name.
- Education level.
- Current degree/course.
- Field of study.
- Interests.
- Existing technical and non-technical skills.
- Self-assessed proficiency.
- Career interests.
- Weekly learning availability.

Use a proficiency scale:

0 — Not learned
1 — Beginner
2 — Basic
3 — Intermediate
4 — Advanced
5 — Highly proficient

Users should be able to add, edit and delete skills.

Make onboarding visually engaging, with clear progress indicators and a smooth multi-step flow.

Allow users to revisit and edit their profile.

---

# 9. CAREER EXPLORER

Build an attractive career discovery experience.

Features:
- Search careers.
- Filter by category.
- Career cards.
- Career details.
- Required skills.
- Responsibilities.
- Learning expectations.
- Related careers.
- Save/favourite careers.
- Compare careers.

The career cards should have elegant interactions and selected 3D hover effects.

Use the glacier-blue palette for the main analytical experience.

The explorer must be genuinely useful, not just a grid of titles.

---

# 10. SKILL-GAP ANALYSIS ENGINE

This is a core feature.

For a selected career, compare the user's current proficiency with the target proficiency for every required skill.

Use this formula:

Skill Achievement = min(Current Proficiency / Target Proficiency, 1)

Overall Match Score:

Match Score = [Σ (Weight × Skill Achievement) / Σ Weight] × 100

Where:
- Current Proficiency is the user's self-assessed level.
- Target Proficiency is the career's required level.
- Weight represents the importance of the skill.

Display:
- Overall match score.
- Skills already meeting requirements.
- Skills requiring improvement.
- Missing skills.
- Highest-priority gaps.
- Recommended learning order.

Include an explanation of how the score is calculated.

Clearly communicate that this is an estimate based on self-reported skills, not an objective certification or probability of getting hired.

Make the visualization engaging with Recharts and custom components.

---

# 11. ADAPTIVE ROADMAP GENERATOR

This is another core feature.

Generate a personalized roadmap based on:
- Selected career.
- Current skills.
- Target skill levels.
- Skill gaps.
- Importance weights.
- Prerequisites.
- Weekly learning availability.

Divide roadmaps into four phases:

**Phase 1 — Foundation**
Build essential prerequisites.

**Phase 2 — Core Skills**
Develop the most important technical and professional skills.

**Phase 3 — Practical Application**
Apply the knowledge through real projects.

**Phase 4 — Career Preparation**
Portfolio, interview preparation, practical demonstrations and career readiness activities.

Each milestone should include:
- Title.
- Description.
- Skills covered.
- Estimated learning effort.
- Curated learning resources.
- Practical activity or project.
- Completion status.

Statuses:
- Not Started.
- In Progress.
- Completed.

### Adaptive duration calculation

Estimate learning effort from:
- Current proficiency.
- Target proficiency.
- Skill importance.
- Prerequisite dependencies.
- Estimated hours needed per proficiency level.

Calculate the calendar duration using:

Estimated Duration = Total Learning Hours / Weekly Available Hours

Display estimates clearly and avoid promising guaranteed completion dates or job readiness.

If a student changes weekly availability, recalculate the timeline without deleting completed milestones.

### Roadmap regeneration

If a student updates skills or changes their target career:
- Identify what has changed.
- Preserve relevant completed milestones.
- Preserve progress on unchanged milestones.
- Flag obsolete milestones.
- Ask for confirmation before replacing the roadmap.
- Save previous roadmap versions.

Never silently destroy user progress.

---

# 12. CURATED LEARNING RESOURCE LIBRARY

Use a curated catalogue of genuinely free resources.

Potential providers:
- freeCodeCamp.
- CS50.
- Khan Academy.
- Microsoft Learn.
- Cisco Networking Academy.
- Google Cloud Skills Boost (free content only).
- Other trustworthy free educational platforms.

Each resource must have:
- Title.
- Provider.
- URL.
- Description.
- Associated skills.
- Relevant careers.
- Difficulty.
- Resource type.
- Free-access status.
- Last verification date.

Do not invent URLs.

Do not label paid resources as free.

Make resource cards attractive and filterable.

---

# 13. CAREER COMPARISON

Allow users to compare up to three career paths.

Compare:
- Career overview.
- Required skills.
- Current skill-match score.
- Shared skills.
- Unique missing skills.
- Estimated learning effort.
- Suggested projects.

Highlight transferable skills across careers.

The purpose is to help students make informed choices.

---

# 14. STUDENT DASHBOARD

Create a personalized dashboard containing:

- Welcome message.
- Selected target career.
- Overall skill-match score.
- Roadmap progress.
- Completed milestones.
- Current milestones.
- Next recommended action.
- Recent activity.
- Learning hours or effort tracking.
- Career recommendations.

All dashboard values must come from actual persisted user data.

Never use hardcoded fake progress or fake analytics.

Create beautiful visualizations and interactive elements.

---

# 15. DATABASE ARCHITECTURE

Use Supabase PostgreSQL.

Create a proper relational schema containing:

1. profiles
2. careers
3. skills
4. career_skills
5. user_skills
6. roadmaps
7. roadmap_milestones
8. resources
9. milestone_resources
10. user_activity
11. career_projects

Use:
- UUID primary keys.
- Foreign keys.
- Appropriate indexes.
- Timestamps.
- Validation constraints.
- Unique constraints where necessary.

Implement Row Level Security.

User-owned records must only be accessible by their owner.

The public career and learning resource catalogues can be readable by authenticated users.

Never expose the Supabase service-role key in frontend code.

Use Supabase Auth for email/password authentication.

Persist all important information in Supabase.

The application must retain user data after refresh and across devices.

---

# 16. APPLICATION ARCHITECTURE

Build a modular React application.

Suggested structure:

src/
  assets/
  components/
    common/
    layout/
    dashboard/
    career/
    skills/
    roadmap/
    resources/
    3d/
  pages/
    Landing.jsx
    Login.jsx
    Signup.jsx
    Onboarding.jsx
    Dashboard.jsx
    CareerExplorer.jsx
    CareerDetails.jsx
    SkillAnalysis.jsx
    CareerComparison.jsx
    Roadmap.jsx
    LearningLibrary.jsx
    Settings.jsx
  services/
    supabase.js
    authService.js
    profileService.js
    careerService.js
    skillService.js
    roadmapService.js
    resourceService.js
  engine/
    skillMatcher.js
    gapAnalyzer.js
    roadmapGenerator.js
    durationEstimator.js
  hooks/
  context/
  utils/
  styles/
  App.jsx
  main.jsx

Keep business logic separate from UI components.

Use reusable components and clear naming conventions.

Avoid giant components and duplicated logic.

---

# 17. MOTION AND INTERACTION QUALITY

I want the application to feel responsive and alive.

Implement:
- Smooth page transitions.
- Animated section reveals.
- Subtle scroll-based effects.
- Interactive career cards.
- Animated progress indicators.
- Expanding roadmap milestones.
- Smooth modal transitions.
- Dynamic background gradients.
- Responsive navigation.
- Thoughtful loading animations.
- Interactive charts.
- Smooth hover and focus states.

Animations should feel deliberate and premium.

Avoid excessive bounce effects and unnecessary movement.

Use Framer Motion for UI transitions and CSS for lightweight ambient animations.

Optimize for mobile and desktop.

---

# 18. RESPONSIVENESS AND ACCESSIBILITY

The application must work properly on:
- Desktop.
- Laptop.
- Tablet.
- Mobile.

Implement:
- Responsive navigation.
- Mobile-friendly cards.
- Proper spacing.
- Accessible colour contrast.
- Keyboard navigation.
- Visible focus indicators.
- Semantic HTML.
- Reduced-motion support.

Do not let 3D objects or animated backgrounds interfere with content readability.

---

# 19. FUNCTIONAL REQUIREMENTS

Every visible button and interaction must work.

Implement:
- Registration.
- Login.
- Logout.
- Profile editing.
- Skill creation.
- Skill editing.
- Skill deletion.
- Career search.
- Career filtering.
- Career selection.
- Skill analysis.
- Score calculation.
- Roadmap generation.
- Milestone status updates.
- Resource navigation.
- Career comparison.
- Roadmap regeneration.
- Settings.

Include:
- Loading states.
- Empty states.
- Error handling.
- Validation.
- Authentication session handling.
- Network failure handling.

Do not use fake functionality or decorative buttons.

---

# 20. DEVELOPMENT PRIORITIES

Build in this order.

**P0 — Core product**
1. Project setup.
2. Supabase connection.
3. Authentication.
4. Onboarding.
5. Profile persistence.
6. Career catalogue.
7. Skill management.
8. Skill-match engine.
9. Skill-gap analysis.
10. Adaptive roadmap generation.
11. Milestone tracking.
12. Roadmap persistence.

**P1 — Important product features**
1. Career comparison.
2. Learning resource library.
3. Dashboard analytics.
4. Roadmap regeneration.
5. Previous roadmap versions.

**P2 — Visual refinement**
1. Thermal gradient effects.
2. 3D hero.
3. Interactive career cards.
4. Advanced motion.
5. Visual polish.
6. Performance optimization.

Build the functionality first, but establish the visual design system from the beginning so that the final application remains visually consistent.

---

# 21. QUALITY ASSURANCE

Test the following scenarios:

- New user registration.
- Existing user login.
- Expired session.
- Incomplete onboarding.
- User with no skills.
- User with multiple skills.
- Duplicate skills.
- Missing skill requirements.
- Career with incomplete resource coverage.
- Roadmap generation.
- Roadmap regeneration.
- Progress preservation.
- Different weekly availability.
- Database/network failure.
- Cross-user access restrictions.
- Mobile responsiveness.

Ensure that the application does not crash when data is missing or incomplete.

---

# 22. IMPORTANT DEVELOPMENT INSTRUCTIONS

Before coding:

1. Analyze the entire specification.
2. Propose a complete application architecture.
3. Define the database schema.
4. Establish the design system and page-level colour themes.
5. Plan the user journey.
6. Identify reusable components.
7. Explain how the skill-gap and roadmap engines will work.

Then proceed with implementation.

Do not stop after creating a landing page.

Do not deliver only a prototype or static mockup.

Do not replace actual functionality with hardcoded examples.

Do not create unnecessary features that distract from the core product.

Do not introduce paid API dependencies.

Do not claim that an AI model exists when the implementation uses deterministic algorithms.

Do not sacrifice performance for visual effects.

If an implementation decision is unclear, choose the simplest reliable solution that meets the specification.

If credentials or Supabase configuration are unavailable, build the integration layer, provide a clear `.env.example`, and explain exactly what configuration is needed. Never fabricate credentials.

Keep the project runnable throughout development.

Provide:
- Complete source code.
- Database SQL/migrations.
- Seed data for careers, skills and resources.
- Environment variable documentation.
- Setup instructions.
- README.
- Testing instructions.

---

# FINAL CREATIVE DIRECTION

I want GYANOMIRAI to feel like a product that a student would genuinely enjoy opening every day.

Imagine a combination of:
- The visual sophistication of a premium creative technology website.
- The clarity of a well-designed learning platform.
- The intelligence of a career analytics tool.
- The depth of an interactive 3D experience.

The design must be distinctive, not a template.

The functionality must be real, not simulated.

The motion must be beautiful, not distracting.

The colour themes must be intentional, not random.

**Most importantly: build GYANOMIRAI as one cohesive product, not as a collection of disconnected pages.**

The final result should be visually memorable, technically sound, responsive, maintainable and ready to demonstrate as a serious engineering project.
