import { Link } from "react-router-dom";
import { ArrowRight, Calendar, ChevronRight } from "lucide-react";
import { Button } from "@/components/animate-ui/components/buttons/button";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";
import { Card, CardContent } from "@/components/ui/card";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChartSimple, faMicrochip, faChartLine, faSchool } from "@fortawesome/free-solid-svg-icons";
import { motion } from "framer-motion";

const stats = [
  {
    icon: faChartSimple,
    label: "Practical, hands-on programmes aligned with employer needs.",
    value: "Industry-Ready Training",
    color: "text-secondary bg-secondary/10 border-secondary/20",
  },
  {
    icon: faMicrochip,
    label: "Online, hybrid, weekend, and after-school options.",
    value: "Flexible Learning",
    color: "text-primary bg-primary/10 border-primary/20",
  },
  {
    icon: faChartLine,
    label: "AI, coding, cybersecurity, digital business, data, and emerging technologies.",
    value: "Career-Focused Skills",
    color: "text-accent bg-accent/10 border-accent/20",
  },
  {
    icon: faSchool,
    label: "Supporting Smart Zimbabwe through digital transformation and innovation.",
    value: "National Development Alignment",
    color: "text-secondary bg-secondary/10 border-secondary/20",
  },
];

const programs = [
  { title: "Applied AI for Business", desc: "A practical, non-technical introduction to using AI tools and strategies to solve real business problems.", path: "/programs#applied-ai" },
  { title: "AI Technical Add-on", desc: "Hands-on foundations in data preparation, models, automation and connecting AI to existing workflows.", path: "/programs#ai-technical-addon" },
  { title: "Advanced AI", desc: "Design, deploy and manage AI solutions, from machine learning to responsible AI governance.", path: "/programs#advanced-ai" },
  { title: "Cybersecurity Professional", desc: "Job-focused training to protect systems, data and people from modern cyber threats.", path: "/programs#cybersecurity-professional" },
];

const events = [
  { title: "Open Day 2026", date: "March 15, 2026", desc: "Explore our campus and meet the faculty." },
  { title: "Tech Hackathon", date: "April 22–24, 2026", desc: "Join the 48-hour coding challenge." },
  { title: "Career Fair", date: "May 10, 2026", desc: "Connect with our industry partners for placement." },
  { title: "AI Workshop", date: "June 05, 2026", desc: "Hands-on session with the latest AI tools." },
  { title: "Graduation Ceremony", date: "July 20, 2026", desc: "Celebrating our latest tech leaders." },
];

const cardVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariant = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 100, damping: 14 } },
};

const Index = () => {
  return (
    <div className="overflow-hidden">
      {/* ── Hero ── */}
      <section className="relative h-[88vh] min-h-[520px] flex items-center">
        <div className="absolute inset-0 overflow-hidden bg-black">
          <video
            autoPlay
            muted
            loop
            playsInline
            className="block w-full h-full object-cover object-top"
          >
            <source src="/kustawi-highlight-reel.mp4" type="video/mp4" />
          </video>
        </div>

        <div className="relative z-10 container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="max-w-2xl"
          >
            <span className="inline-block mb-4 px-3 py-1 rounded-full bg-secondary/20 border border-secondary/30 text-white/90 text-xs font-semibold uppercase tracking-widest">
              Zimbabwe's Technology Institute
            </span>
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
              Building Zimbabwe's Industry-Ready Digital Workforce
            </h1>
            <p className="text-lg md:text-xl text-white/80 mb-10 font-body leading-relaxed max-w-xl">
              KIT equips students, youth, professionals, and communities with practical digital and technology skills aligned with the future of work, innovation, and Smart Zimbabwe.
            </p>
            <div className="flex flex-wrap gap-4">
              <Button
                asChild
                size="lg"
                className="bg-secondary hover:bg-secondary-light text-white font-semibold text-base px-8 py-6 h-auto rounded-xl shadow-lg transition-colors"
              >
                <Link to="/admissions#apply">Apply Now</Link>
              </Button>
              <Button
                asChild
                size="lg"
                className="bg-white/10 border-2 border-white/30 text-white hover:bg-white/20 text-base px-8 py-6 h-auto rounded-xl backdrop-blur-sm transition-colors"
              >
                <Link to="/programs">Explore Programmes</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Why KIT ── */}
      <section className="py-16 bg-white border-b border-border">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-display text-2xl md:text-3xl font-bold mb-3 text-foreground">
              Why Students Choose KIT
            </h2>
            <p className="text-muted-foreground text-sm md:text-base font-body">
              Bridging the gap between standard education and industrial requirements.
            </p>
          </div>

          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-80px" }}
            variants={cardVariants}
          >
            {stats.map((s) => (
              <motion.div
                key={s.label}
                variants={itemVariant}
                whileHover={{ y: -6, transition: { duration: 0.2 } }}
                className="bg-card border border-border rounded-2xl p-6 text-center shadow-sm hover:shadow-md transition-all duration-300 flex flex-col items-center"
              >
                <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-4 border ${s.color}`}>
                  <FontAwesomeIcon icon={s.icon} className="w-5 h-5" />
                </div>
                <div className="text-lg font-display font-bold text-foreground mb-2">{s.value}</div>
                <div className="text-sm text-muted-foreground font-body leading-relaxed">{s.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Programmes Preview ── */}
      <section className="py-24 bg-card/60 border-b border-border">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="font-display text-3xl md:text-4xl font-bold mb-4 text-foreground"
            >
              Professional Courses
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-muted-foreground font-body text-base md:text-lg"
            >
              Practical AI and cybersecurity training for individuals, professionals and organisations.
            </motion.p>
          </div>

          <motion.div
            className="grid md:grid-cols-2 lg:grid-cols-4 gap-6"
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-80px" }}
            variants={cardVariants}
          >
            {programs.map((p) => (
              <motion.div key={p.title} variants={itemVariant} whileHover={{ y: -6 }} className="flex">
                <Link
                  to={p.path}
                  className="group flex flex-col justify-between w-full bg-white border border-border hover:border-secondary/40 rounded-2xl p-6 hover:shadow-lg transition-all duration-300"
                >
                  <div>
                    {/* Green top indicator */}
                    <div className="w-8 h-1 rounded-full bg-secondary mb-5 group-hover:w-12 transition-all duration-300" />
                    <h3 className="font-display font-bold text-lg mb-3 text-foreground group-hover:text-secondary transition-colors duration-300">
                      {p.title}
                    </h3>
                    <p className="text-sm text-muted-foreground font-body leading-relaxed mb-6">
                      {p.desc}
                    </p>
                  </div>
                  <span className="text-secondary text-sm font-semibold flex items-center gap-1 mt-auto">
                    Explore Details <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
                  </span>
                </Link>
              </motion.div>
            ))}
          </motion.div>

          <div className="text-center mt-12">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
            >
              <Button
                asChild
                variant="outline"
                className="border-primary text-primary hover:bg-primary hover:text-white font-semibold transition-all duration-300 px-8 py-5 h-auto rounded-xl"
              >
                <Link to="/programs">View All Courses</Link>
              </Button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Upcoming Events ── */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4 text-foreground">
              Upcoming Events
            </h2>
            <p className="text-muted-foreground font-body text-base md:text-lg">
              Stay updated with the latest workshops, hackathons, and networking opportunities.
            </p>
          </div>

          <div className="relative px-4 sm:px-12 py-4">
            <Carousel
              opts={{ align: "start", loop: true }}
              plugins={[Autoplay({ delay: 3500 })]}
              className="w-full"
            >
              <CarouselContent className="pb-6">
                {events.map((event, index) => (
                  <CarouselItem key={index} className="md:basis-1/2 lg:basis-1/3 pb-4">
                    <motion.div whileHover={{ y: -5 }} transition={{ duration: 0.2 }} className="h-full">
                      <Card className="border border-border bg-card overflow-hidden group hover:shadow-xl transition-all duration-300 h-full flex flex-col justify-between rounded-2xl">
                        {/* Colour band: alternating navy / green */}
                        <div className={`h-1.5 w-full ${index % 2 === 0 ? "bg-secondary" : "bg-primary"}`} />
                        <CardContent className="p-6 flex flex-col justify-between flex-grow">
                          <div>
                            <div className={`flex items-center gap-2 font-semibold mb-4 text-xs uppercase tracking-wider ${index % 2 === 0 ? "text-secondary" : "text-primary"}`}>
                              <Calendar className="w-4 h-4" />
                              <span>{event.date}</span>
                            </div>
                            <h3 className="font-display font-bold text-xl mb-3 text-foreground group-hover:text-primary transition-colors duration-300">
                              {event.title}
                            </h3>
                            <p className="text-muted-foreground font-body text-sm leading-relaxed mb-6">
                              {event.desc}
                            </p>
                          </div>
                          <Button
                            variant="link"
                            className="p-0 h-auto text-secondary hover:text-primary font-semibold flex items-center gap-1.5 transition-colors self-start"
                          >
                            Register Now <ArrowRight className="w-4 h-4" />
                          </Button>
                        </CardContent>
                      </Card>
                    </motion.div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious className="-left-4 sm:-left-12 border-border text-foreground hover:bg-primary hover:border-primary hover:text-white transition-all animate-none" />
              <CarouselNext className="-right-4 sm:-right-12 border-border text-foreground hover:bg-primary hover:border-primary hover:text-white transition-all animate-none" />
            </Carousel>
          </div>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className="relative py-28 overflow-hidden bg-secondary">
        {/* Subtle decorative accent lines */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-20 -right-20 w-96 h-96 rounded-full border border-white/10" />
          <div className="absolute -bottom-32 -left-16 w-[28rem] h-[28rem] rounded-full border border-white/10" />
          <div className="absolute top-1/2 left-1/4 w-1 h-24 bg-white/15 rounded-full" />
          <div className="absolute top-1/3 right-1/3 w-1 h-16 bg-white/10 rounded-full" />
        </div>

        <div className="container mx-auto px-4 relative z-10 text-center max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            <span className="inline-block px-4 py-1.5 rounded-full bg-white/15 border border-white/25 text-white text-xs uppercase tracking-widest font-bold">
              Shape the Future
            </span>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold text-white leading-tight">
              Start Your Digital Future Today
            </h2>
            <p className="text-white/85 font-body text-base sm:text-lg max-w-xl mx-auto leading-relaxed">
              Join a new generation of innovators, creators, and industry-ready professionals shaping Zimbabwe's digital economy.
            </p>
            <div className="flex flex-wrap gap-4 justify-center pt-2">
              <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
                <Button
                  asChild
                  size="lg"
                  className="bg-white hover:bg-gray-100 text-secondary font-bold px-10 py-6 h-auto text-base rounded-xl shadow-xl transition-colors"
                >
                  <Link to="/admissions#apply">Apply Now</Link>
                </Button>
              </motion.div>
              <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
                <Button
                  asChild
                  size="lg"
                  className="bg-white/10 border-2 border-white/25 text-white hover:bg-white/20 font-semibold px-8 py-6 h-auto text-base rounded-xl backdrop-blur-sm transition-colors"
                >
                  <Link to="/programs">
                    View Courses <ChevronRight className="w-4 h-4 ml-1 inline" />
                  </Link>
                </Button>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Index;
