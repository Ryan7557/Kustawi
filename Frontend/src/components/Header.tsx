import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Search } from "lucide-react";
import { socialLinks } from "./socialLinks";

const Header = () => {
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = search.trim();
    if (query) {
      navigate(`/search?q=${encodeURIComponent(query)}`);
    }
  };

  return (
    <>
      <div className="border-b-[3px] border-[#76513b] bg-white">
        <div className="container mx-auto flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <form onSubmit={handleSearch} role="search" className="flex w-full max-w-md">
            <label htmlFor="site-search" className="sr-only">Search the site</label>
            <input
              id="site-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search the site..."
              className="h-11 min-w-0 flex-1 rounded-l-md border border-r-0 border-border bg-white px-3 text-sm text-foreground outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20"
            />
            <button
              type="submit"
              aria-label="Search"
              className="flex h-11 w-12 items-center justify-center rounded-r-md bg-secondary text-white transition-colors hover:bg-secondary-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2"
            >
              <Search className="h-5 w-5" aria-hidden="true" />
            </button>
          </form>

          <div className="flex items-center justify-end gap-1 sm:gap-2">
            {socialLinks.map(({ href, icon, label, external }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                title={label}
                {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="flex h-11 w-11 items-center justify-center rounded-full text-secondary transition-colors hover:bg-secondary/10 hover:text-secondary-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
              >
                <FontAwesomeIcon icon={icon} className="h-6 w-6" />
              </a>
            ))}
          </div>
        </div>
      </div>
      <header className="w-full bg-white py-3 px-4 border-b border-border">
        <div className="container mx-auto flex justify-center">
          <Link to="/" aria-label="Kustawi Institute of Technology home" className="inline-flex items-center justify-center hover:opacity-90 transition-opacity">
            <img src="/logo.png" alt="Kustawi Institute of Technology" className="h-40 sm:h-48 w-auto object-contain" />
          </Link>
        </div>
      </header>
    </>
  );
};

export default Header;
