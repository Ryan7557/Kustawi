import { useState, forwardRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ChevronDown, Menu, X } from "lucide-react";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";
import { useAppStore } from "@/store";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/animate-ui/components/radix/dropdown-menu";

const navItems = [
  { label: "Home", path: "/" },
  {
    label: "About Us",
    path: "/about",
    children: [
      { label: "Mission & Vision", path: "/about#mission" },
      { label: "Faculty Profiles", path: "/about#faculty" },
      { label: "Industry Partnerships", path: "/about#partnerships" },
    ],
  },
  {
    label: "Professional Courses",
    path: "/programs",
    children: [
      { label: "Applied AI for Business", path: "/programs#applied-ai" },
      { label: "AI Technical Add-on", path: "/programs#ai-technical-addon" },
      { label: "Advanced AI", path: "/programs#advanced-ai" },
      { label: "Cybersecurity Professional", path: "/programs#cybersecurity-professional" },
      { label: "Why train with KIT", path: "/programs#why-kit" },
      { label: "Who it's for", path: "/programs#who-its-for" },
      { label: "Enquire", path: "/programs#enquire" },
    ],
  },
  {
    label: "Admissions",
    path: "/admissions",
    children: [
      { label: "Application Form", path: "/admissions#apply" },
      { label: "Requirements", path: "/admissions#requirements" },
      { label: "FAQs", path: "/admissions#faqs" },
    ],
  },
  { label: "Shop", path: "/shop" },
  {
    label: "Resources",
    path: "/resources",
    children: [
      { label: "Curriculum Maps", path: "/resources#curriculum" },
      { label: "Virtual Labs", path: "/resources#labs" },
      { label: "Virtual Library", path: "/resources#library" },
      { label: "External Links", path: "/resources#links" },
    ],
  },
  {
    label: "News & Updates",
    path: "/news",
    children: [
      { label: "Announcements", path: "/news#announcements" },
      { label: "Industry Trends", path: "/news#trends" },
      { label: "Alumni Success Stories", path: "/news#alumni" },
    ],
  },
  { label: "Team", path: "/team" },
  { label: "Contact", path: "/contact" },
];

const Navbar = () => {
  const { isMobileMenuOpen, setIsMobileMenuOpen } = useAppStore();
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <nav className="bg-white sticky top-0 z-50 shadow-md border-b border-primary/10">
      <div className="max-w-[1600px] mx-auto flex items-center justify-between py-2 px-4 gap-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 hover:opacity-90 transition-opacity shrink-0">
          <div className="bg-white rounded-xl p-1.5 shadow-sm">
            <img
              src="/logo.png"
              alt="Kustawi Institute of Technology"
              className="h-16 w-auto object-contain"
            />
          </div>
          <span className="font-display font-bold text-lg tracking-tight text-primary leading-tight hidden xl:block">
            Kustawi Institute of Technology
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden lg:flex items-center gap-2 flex-1 justify-center">
          <NavigationMenu>
            <NavigationMenuList className="flex gap-0.5 relative">
              {navItems.map((item) => (
                <NavigationMenuItem key={item.label} className="relative">
                  {item.children ? (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button
                          className={`group flex items-center gap-1 bg-transparent text-primary/80 font-medium hover:text-primary hover:bg-primary/5 data-[state=open]:text-primary data-[state=open]:bg-primary/5 transition-colors px-3 py-2 rounded-md text-sm outline-none focus:outline-none ${
                            location.pathname === item.path
                              ? "bg-primary/10 text-primary font-semibold"
                              : ""
                          }`}
                        >
                          {item.label}
                          <ChevronDown className="w-3.5 h-3.5 ml-0.5 opacity-60 transition-transform duration-300 group-hover:translate-y-0.5 group-data-[state=open]:rotate-180 group-data-[state=open]:translate-y-0" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        align="start"
                        sideOffset={8}
                        highlightClassName="bg-secondary/10"
                        className="w-60 p-1.5 bg-white rounded-xl shadow-2xl border border-gray-200 z-50"
                      >
                        {item.children.map((child) => (
                          <DropdownMenuItem
                            key={child.label}
                            onSelect={() => navigate(child.path)}
                            className="block px-3 py-2.5 text-sm font-medium text-primary focus:bg-transparent focus:text-secondary hover:text-secondary hover:bg-secondary/8 transition-colors rounded-lg cursor-pointer outline-none focus:outline-none focus:ring-0"
                          >
                            {child.label}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  ) : (
                    <Link to={item.path}>
                      <NavigationMenuLink
                        className={`${navigationMenuTriggerStyle()} bg-transparent text-primary/80 font-medium hover:text-primary hover:bg-primary/5 transition-colors text-sm ${
                          location.pathname === item.path
                            ? "bg-primary/10 text-primary font-semibold"
                            : ""
                        }`}
                      >
                        {item.label}
                      </NavigationMenuLink>
                    </Link>
                  )}
                </NavigationMenuItem>
              ))}
            </NavigationMenuList>
          </NavigationMenu>
        </div>

        {/* Apply Now CTA */}
        <Link
          to="/admissions#apply"
          className="hidden lg:inline-flex items-center gap-1.5 bg-secondary hover:bg-secondary-light text-white font-semibold text-sm px-5 py-2.5 rounded-lg transition-colors shrink-0 shadow-sm"
        >
          Apply Now
        </Link>

        {/* Mobile toggle */}
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="lg:hidden text-primary p-2 hover:bg-primary/5 rounded-md transition-colors"
        >
          {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Nav */}
      {isMobileMenuOpen && (
        <div className="lg:hidden absolute top-full left-0 w-full bg-white border-t border-primary/10 max-h-[calc(100vh-80px)] overflow-y-auto shadow-2xl">
          {navItems.map((item) => (
            <div key={item.label} className="border-b border-primary/5 last:border-0">
              <div className="flex items-center justify-between">
                <Link
                  to={item.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`block px-5 py-3.5 text-sm font-medium flex-1 transition-colors ${
                    location.pathname === item.path
                      ? "text-secondary bg-primary/5"
                      : "text-primary/80 hover:bg-primary/5 hover:text-primary"
                  }`}
                >
                  {item.label}
                </Link>
                {item.children && (
                  <button
                    onClick={() =>
                      setOpenDropdown(
                        openDropdown === item.label ? null : item.label
                      )
                    }
                    className="px-4 py-3.5 text-primary/60 w-12 flex justify-center items-center hover:bg-primary/5 hover:text-primary transition-colors"
                  >
                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${
                        openDropdown === item.label ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                )}
              </div>
              {item.children && openDropdown === item.label && (
                <div className="bg-primary/5 pl-5 border-l-2 border-secondary/40 ml-4 mb-1">
                  {item.children.map((child) => (
                    <Link
                      key={child.label}
                      to={child.path}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`block px-4 py-2.5 text-sm transition-colors ${
                        location.pathname === child.path
                          ? "text-secondary font-semibold"
                          : "text-primary/70 hover:text-primary"
                      }`}
                    >
                      {child.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
          {/* Mobile Apply Now */}
          <div className="p-4">
            <Link
              to="/admissions#apply"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block w-full text-center bg-secondary hover:bg-secondary-light text-white font-semibold text-sm px-5 py-3 rounded-lg transition-colors"
            >
              Apply Now
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
