import { Link } from "react-router-dom";
import { ArrowRight, BrainCircuit, BriefcaseBusiness, Building2, CheckCircle2, Cpu, GraduationCap, Mail, ShieldCheck, Sparkles, Users } from "lucide-react";

const benefits = [
  { title: "Greater efficiency", description: "Automate repetitive work and free people for higher-value tasks.", icon: Sparkles },
  { title: "More innovation", description: "Spot opportunities for new products, services and smarter processes.", icon: BrainCircuit },
  { title: "Higher productivity", description: "Equip teams with tools and methods that save time and reduce errors.", icon: CheckCircle2 },
  { title: "Stronger security", description: "Reduce risk, protect data and build trust with customers and partners.", icon: ShieldCheck },
];

const courses = [
  {
    id: "applied-ai",
    level: "Core course",
    number: "1.",
    title: "Applied AI for Business",
    description: "A practical, non-technical introduction to using AI tools and strategies to solve real business problems. No coding background is needed.",
    value: [
      "Identify where AI can improve operations, marketing, finance, HR and customer service",
      "Use generative AI tools for writing, analysis, research and reporting",
      "Build a business case and responsible-use approach for AI projects",
    ],
    advantages: [
      "Immediate time savings on everyday tasks",
      "Better, faster data-informed decisions",
      "Confidence to lead AI adoption in your team",
      "Suited to managers, executives and all professionals",
    ],
  },
  {
    id: "ai-technical-addon",
    level: "Optional add-on",
    number: "2.",
    title: "AI Technical Add-on",
    description: "An optional hands-on module for participants who want to go beyond using AI tools and understand how they are built and connected.",
    value: [
      "Learn the foundations of data preparation, models and automation",
      "Connect AI to existing systems, spreadsheets and workflows",
      "Practise with guided, real-world technical exercises",
    ],
    advantages: [
      "Bridges the gap between business and technical teams",
      "Lets you prototype and automate your own solutions",
      "Flexible: add it only if your role needs it",
      "Prepares you for the Advanced AI course",
    ],
  },
  {
    id: "advanced-ai",
    level: "Advanced",
    number: "3.",
    title: "Advanced AI",
    description: "A deeper programme for professionals and technical teams who want to design, deploy and manage AI solutions at scale.",
    value: [
      "Explore machine learning, deep learning and generative AI in depth",
      "Learn to deploy, monitor and govern AI systems responsibly",
      "Apply advanced techniques to forecasting, automation and intelligent products",
    ],
    advantages: [
      "Build in-house AI expertise instead of relying only on outsiders",
      "Drive innovation and competitive advantage",
      "Strengthen your career in a fast-growing field",
      "Ethical and governance skills for trusted AI",
    ],
  },
  {
    id: "cybersecurity-professional",
    level: "Professional",
    number: "4.",
    title: "Cybersecurity Professional",
    description: "Job-focused training in protecting systems, data and people from modern cyber threats, relevant to every industry that works online.",
    value: [
      "Understand current threats, from phishing to ransomware and AI-enabled attacks",
      "Learn risk assessment, security controls and incident response",
      "Build policies and practices that protect data and meet compliance needs",
    ],
    advantages: [
      "Lower risk of costly breaches and downtime",
      "Builds customer, partner and regulator trust",
      "Develops in-demand, portable professional skills",
      "Pairs naturally with AI courses for safe adoption",
    ],
  },
];

const audiences = [
  { title: "Individuals", description: "Upskill, change careers or stand out with in-demand AI and security skills.", icon: Users },
  { title: "Professionals", description: "Apply AI and security best practice directly in your role and sector.", icon: BriefcaseBusiness },
  { title: "Corporates and teams", description: "Group training and tailored programmes that raise capability across your organisation.", icon: Building2 },
];

const Programs = () => (
  <div className="bg-background">
    <section className="hero-gradient py-20 md:py-24">
      <div className="container mx-auto px-4 max-w-5xl">
        <p className="text-secondary font-semibold uppercase tracking-[0.18em] text-xs mb-4">Kustawi Institute of Technology</p>
        <h1 className="font-display text-4xl md:text-5xl font-bold text-primary-foreground mb-6 max-w-3xl">Professional skills for a changing world</h1>
        <p className="text-primary-foreground/80 text-lg md:text-xl leading-relaxed max-w-3xl mb-9">
          Kustawi Institute of Technology offers practical corporate and professional courses that help teams work faster, innovate with confidence and protect what matters, across every industry.
        </p>
        <div className="flex flex-wrap gap-4">
          <a href="#courses" className="inline-flex items-center gap-2 bg-secondary hover:bg-secondary-light text-white font-semibold px-6 py-3 rounded-lg transition-colors">Explore courses <ArrowRight className="w-4 h-4" /></a>
          <a href="#enquire" className="inline-flex items-center gap-2 border border-white/40 text-white hover:bg-white/10 font-semibold px-6 py-3 rounded-lg transition-colors">Enquire now</a>
        </div>
      </div>
    </section>

    <section id="why-kit" className="container mx-auto px-4 py-16 md:py-20 max-w-5xl scroll-mt-24">
      <div className="max-w-3xl mb-9">
        <h2 className="font-display text-3xl md:text-4xl font-bold text-primary mb-4">Why train with KIT</h2>
        <p className="text-muted-foreground text-lg leading-relaxed">Technology skills are now a business advantage. Our programmes turn AI and cybersecurity from buzzwords into everyday capability.</p>
      </div>
      <div className="grid sm:grid-cols-2 gap-5">
        {benefits.map(({ title, description, icon: Icon }) => (
          <article key={title} className="rounded-2xl border border-border bg-card p-6 md:p-7 hover:border-secondary/50 hover:shadow-md transition-all">
            <div className="w-10 h-10 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center mb-4"><Icon className="w-5 h-5" /></div>
            <h3 className="font-display text-xl font-bold text-foreground mb-2">{title}</h3>
            <p className="text-muted-foreground leading-relaxed">{description}</p>
          </article>
        ))}
      </div>
    </section>

    <section id="courses" className="bg-muted/30 border-y border-border py-16 md:py-20 scroll-mt-20">
      <div className="container mx-auto px-4 max-w-5xl">
        <div className="max-w-3xl mb-10">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-primary mb-4">Our professional courses</h2>
          <p className="text-muted-foreground text-lg leading-relaxed">Four programmes that can be taken individually or combined into a learning pathway for you or your organisation.</p>
        </div>
        <div className="space-y-6">
          {courses.map((course) => (
            <article id={course.id} key={course.id} className="scroll-mt-28 bg-card border border-border border-l-4 border-l-secondary rounded-2xl p-6 md:p-8 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <span className="inline-flex items-center rounded-full bg-secondary/10 text-secondary px-3 py-1 text-xs font-bold uppercase tracking-wide">{course.level}</span>
                <span className="text-sm text-muted-foreground">Professional development</span>
              </div>
              <h3 className="font-display text-2xl md:text-3xl font-bold text-primary mb-3">{course.number} {course.title}</h3>
              <p className="text-foreground/85 text-base md:text-lg leading-relaxed mb-7 max-w-4xl">{course.description}</p>
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-4">How it brings value</h4>
                  <ul className="space-y-3">
                    {course.value.map((item) => <li key={item} className="flex gap-3 text-sm md:text-base text-foreground/90 leading-relaxed"><CheckCircle2 className="w-4 h-4 text-secondary shrink-0 mt-1" />{item}</li>)}
                  </ul>
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-4">Advantages of taking it</h4>
                  <ul className="space-y-3">
                    {course.advantages.map((item) => <li key={item} className="flex gap-3 text-sm md:text-base text-foreground/90 leading-relaxed"><ArrowRight className="w-4 h-4 text-secondary shrink-0 mt-1" />{item}</li>)}
                  </ul>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>

    <section id="who-its-for" className="container mx-auto px-4 py-16 md:py-20 max-w-5xl scroll-mt-24">
      <div className="max-w-3xl mb-9">
        <h2 className="font-display text-3xl md:text-4xl font-bold text-primary mb-4">Who our courses are for</h2>
        <p className="text-muted-foreground text-lg leading-relaxed">Designed for all industries, including banking and finance, government, health, education, mining, agriculture, retail, telecoms and more.</p>
      </div>
      <div className="grid md:grid-cols-3 gap-5">
        {audiences.map(({ title, description, icon: Icon }) => (
          <article key={title} className="rounded-2xl border border-border bg-card p-6">
            <Icon className="w-6 h-6 text-secondary mb-4" />
            <h3 className="font-display text-xl font-bold text-foreground mb-2">{title}</h3>
            <p className="text-muted-foreground leading-relaxed">{description}</p>
          </article>
        ))}
      </div>
    </section>

    <section id="enquire" className="bg-primary text-primary-foreground py-16 md:py-20 scroll-mt-20">
      <div className="container mx-auto px-4 max-w-3xl text-center">
        <GraduationCap className="w-10 h-10 text-secondary mx-auto mb-4" />
        <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">Start your learning journey</h2>
        <p className="text-primary-foreground/75 text-lg mb-7">Ask about course dates, corporate packages and tailored in-house training.</p>
        <a href="mailto:info@kit.ac.zw" className="inline-flex items-center gap-2 text-xl md:text-2xl font-bold underline underline-offset-4 hover:text-secondary transition-colors"><Mail className="w-5 h-5" />info@kit.ac.zw</a>
        <div className="mt-8">
          <Link to="/contact" className="inline-flex items-center gap-2 rounded-lg bg-secondary hover:bg-secondary-light text-white font-semibold px-7 py-3 transition-colors">Send an enquiry <ArrowRight className="w-4 h-4" /></Link>
        </div>
      </div>
    </section>
  </div>
);

export default Programs;
