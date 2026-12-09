import { motion } from "framer-motion";
import { Linkedin, Mail } from "lucide-react";

import revSMatsa from "@/assets/Rev S Matsa.jpeg";
import princeTanakaMatsa from "@/assets/Prince Tanaka Matsa.jpg";
import rumbidzayiMudziviri from "@/assets/Rumbidzayi Mudziviri.jpeg";
import tendai from "@/assets/Tendai Nyandoro.jpeg";
import julius from "@/assets/Julius Mashanda.jpg";

const team = [
  {
    name: "Rev S Matsa",
    role: "Chief Executive Officer",
    bio: "Visionary leader driving Kustawi's mission to equip Africa's next generation with future-ready digital skills.",
    image: revSMatsa,
    objectPosition: "object-top",
  },
  {
    name: "Prince Tanaka Matsa",
    role: "Director of Programmes",
    bio: "Passionate educator and curriculum designer ensuring every programme meets industry and learner needs.",
    image: princeTanakaMatsa,
    objectPosition: "object-center",
  },
  {
    name: "Rumbidzayi Mudziviri",
    role: "Director of Programmes",
    bio: "Passionate educator and curriculum designer ensuring every programme meets industry and learner needs.",
    image: rumbidzayiMudziviri,
    objectPosition: "object-top",
  },
  {
    name: "Tendai Nyandoro",
    role: "Head of Technology",
    bio: "Technology strategist overseeing Kustawi's digital infrastructure, virtual labs, and learning platforms.",
    image: tendai,
    objectPosition: "object-top",
  },
  {
    name: "Julius Mashanda",
    role: "Liaison Officer",
    bio: "Builds and nurtures strategic industry alliances that create real-world pathways for Kustawi graduates.",
    image: julius,
    objectPosition: "object-center",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.12 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 32 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 90, damping: 14 },
  },
};

const Team = () => {
  return (
    <div>
      {/* Hero banner */}
      <section className="hero-gradient py-20">
        <div className="container mx-auto px-4 text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="font-display text-4xl md:text-5xl font-bold text-primary-foreground mb-4"
          >
            Meet the Team
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="text-primary-foreground/75 max-w-2xl mx-auto text-lg"
          >
            The dedicated people behind Kustawi Institute of Technology — united by a shared purpose to transform lives through inclusive, future-focused digital education.
          </motion.p>
        </div>
      </section>

      {/* Team grid */}
      <section className="container mx-auto px-4 py-16 max-w-5xl">
        <motion.div
          className="grid sm:grid-cols-2 lg:grid-cols-2 gap-8"
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
        >
          {team.map((member) => (
            <motion.div
              key={member.name}
              variants={cardVariants}
              whileHover={{ y: -6, transition: { duration: 0.2 } }}
              className="bg-card border border-border rounded-2xl overflow-hidden flex flex-col"
            >
              {/* Photo */}
              <div className="bg-muted h-80 overflow-hidden">
                <img
                  src={member.image}
                  alt={member.name}
                  className={`w-full h-full object-cover ${member.objectPosition} transition-transform duration-500 hover:scale-105`}
                />
              </div>

              {/* Info */}
              <div className="p-6 flex flex-col flex-1">
                <h3 className="font-display text-xl font-bold text-foreground leading-tight">{member.name}</h3>
                <p className="text-accent font-semibold text-sm mt-0.5 mb-3">{member.role}</p>
                <p className="text-muted-foreground text-sm leading-relaxed flex-1">{member.bio}</p>

                {/* Social row */}
                <div className="flex gap-3 mt-5 pt-4 border-t border-border">
                  <a
                    href="mailto:info@kit.ac.zw"
                    className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-secondary transition-colors"
                  >
                    <Mail className="w-4 h-4" />
                    <span>Email</span>
                  </a>
                  <a
                    href="https://www.linkedin.com/company/kustawi"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-secondary transition-colors"
                  >
                    <Linkedin className="w-4 h-4" />
                    <span>LinkedIn</span>
                  </a>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Join the team CTA */}
      <section className="bg-card border-t border-border py-14">
        <div className="container mx-auto px-4 text-center max-w-xl">
          <h2 className="font-display text-2xl md:text-3xl font-bold mb-3">Want to join our team?</h2>
          <p className="text-muted-foreground mb-6 text-sm">
            We are always looking for passionate educators, technologists, and industry professionals who share our vision for Africa's digital future.
          </p>
          <a
            href="/contact"
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-semibold px-7 py-3 rounded-lg hover:bg-secondary transition-colors text-sm"
          >
            Get in Touch
          </a>
        </div>
      </section>
    </div>
  );
};

export default Team;
