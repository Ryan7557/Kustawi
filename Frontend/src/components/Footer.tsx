import { Link } from "react-router-dom";
import { Mail, Phone, MapPin, Landmark, Smartphone } from "lucide-react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFacebook, faInstagram, faLinkedin, faXTwitter, faTiktok } from "@fortawesome/free-brands-svg-icons";

const Footer = () => {
  return (
    <footer className="bg-white text-primary border-t border-primary/10">
      <div className="container mx-auto px-4 pt-12 pb-6">
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-8 mb-10">
          {/* Brand column */}
          <div className="flex flex-col gap-4">
            <Link to="/" className="inline-block w-fit">
              <img
                src="/logo.png"
                alt="Kustawi Institute of Technology"
                className="h-32 w-auto object-contain bg-transparent"
              />
            </Link>
            <p className="text-sm text-primary/70 leading-relaxed font-body">
              Bridging the digital skills gap. Empowering previously disadvantaged talent across Zimbabwe and Africa.
            </p>
            {/* Social icons */}
            <div className="flex gap-3 mt-1">
              {[
                { href: "#", icon: faFacebook, label: "Facebook" },
                { href: "#", icon: faInstagram, label: "Instagram" },
                {
                  href: "https://www.linkedin.com/company/kustawi-institute-of-technology/",
                  icon: faLinkedin,
                  label: "LinkedIn",
                  external: true,
                },
                { href: "#", icon: faXTwitter, label: "X (Twitter)" },
                {
                  href: "https://www.tiktok.com/@kustawi6?_r=1&_t=ZS-94ni0wgQQ8W",
                  icon: faTiktok,
                  label: "TikTok",
                  external: true,
                },
              ].map(({ href, icon, label, external }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="w-8 h-8 rounded-lg bg-primary/5 hover:bg-secondary flex items-center justify-center transition-colors text-primary/70 hover:text-white"
                >
                  <FontAwesomeIcon icon={icon} className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display font-semibold text-primary mb-4 text-sm uppercase tracking-wider">Quick Links</h4>
            <ul className="space-y-2.5">
              {[
                { label: "Programmes", to: "/programs" },
                { label: "Admissions", to: "/admissions" },
                { label: "Resources", to: "/resources" },
                { label: "Shop", to: "/shop" },
              ].map(({ label, to }) => (
                <li key={label}>
                  <Link to={to} className="text-sm text-primary/70 hover:text-secondary transition-colors font-body">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-display font-semibold text-primary mb-4 text-sm uppercase tracking-wider">Support</h4>
            <ul className="space-y-2.5">
              {[
                { label: "About Us", to: "/about" },
                { label: "Contact", to: "/contact" },
                { label: "News & Updates", to: "/news" },
                { label: "FAQs", to: "/admissions#faqs" },
              ].map(({ label, to }) => (
                <li key={label}>
                  <Link to={to} className="text-sm text-primary/70 hover:text-secondary transition-colors font-body">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="font-display font-semibold text-primary mb-4 text-sm uppercase tracking-wider">Contact</h4>
            <div className="space-y-3">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-secondary mt-0.5 shrink-0" />
                <span className="text-sm text-primary/70 font-body">Harare North Address: 175 Waller Avenue
Groombridge
Harare
Zimbabwe</span>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-secondary mt-0.5 shrink-0" />
               
<span className="text-sm text-primary/70 font-body">CBD Address: 23 Tanganyika House, Ground Floor (Corner of 3rd Street & Kwame Nkrumah Avenue), Harare, Zimbabwe</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-secondary mt-0.5 shrink-0" />
                <div className="flex flex-col text-sm text-primary/70 font-body gap-0.5">
                  <span>Phone / WhatsApp:+263 777 996 402</span>
                  <span>+263 77 652 7713 / +263 242 706476</span>
                  <span>+27 83 708 2515</span>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-secondary shrink-0" />
                <a href="mailto:info@kit.ac.zw" className="text-sm text-primary/70 hover:text-secondary transition-colors font-body">
                  info@kit.ac.zw
                </a>
              </div>
            </div>
            {/* Apply Now CTA in footer */}
            <Link
              to="/admissions#apply"
              className="inline-flex mt-6 bg-secondary hover:bg-secondary-light text-white font-semibold text-sm px-5 py-2.5 rounded-lg transition-colors"
            >
              Apply Now →
            </Link>
          </div>
          {/* Payment Details */}
          <div>
            <h4 className="font-display font-semibold text-primary mb-4 text-sm uppercase tracking-wider">Make a Payment</h4>
            <div className="space-y-5">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Landmark className="w-5 h-5 text-secondary shrink-0" aria-hidden="true" />
                  <h5 className="font-semibold text-sm text-primary">Bank Transfer</h5>
                </div>
                <div className="text-sm text-primary/70 font-body space-y-1">
                  <p>Zimbabwe Women&apos;s MicroFinance Bank (ZWMB)</p>
                  <p>Account name: Kustawi Institute of Technology</p>
                  <p>Account number: <span className="font-semibold text-primary">340101836250101</span></p>
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Smartphone className="w-5 h-5 text-green-700 shrink-0" aria-hidden="true" />
                  <h5 className="font-semibold text-sm text-primary">EcoCash</h5>
                </div>
                <div className="text-sm text-primary/70 font-body space-y-1">
                  <p>Account name: Shelter Matsa</p>
                  <p>Number: <span className="font-semibold text-primary">+263 77 357 5515</span></p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-primary/10 pt-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-primary/60 font-body">
          <span>© {new Date().getFullYear()} Kustawi Institute of Technology. All rights reserved.</span>
          <span className="hidden sm:block">Zimbabwe's Industry-Ready Digital Institute</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
