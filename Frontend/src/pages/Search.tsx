import { Link, useSearchParams } from "react-router-dom";
import { Search as SearchIcon } from "lucide-react";

const searchEntries = [
  {
    title: "Home",
    path: "/",
    summary: "Discover Kustawi Institute of Technology and our digital skills training.",
    content: "Kustawi Institute of Technology Zimbabwe Africa digital skills education training empower talent",
  },
  {
    title: "About Us",
    path: "/about",
    summary: "Learn about our mission, vision, faculty and industry partnerships.",
    content: "about mission vision faculty team industry partnerships institute",
  },
  {
    title: "Professional Courses",
    path: "/programs",
    summary: "Explore Applied AI for Business, AI Technical Add-on, Advanced AI and Cybersecurity Professional courses.",
    content: "programmes courses applied AI business technical addon advanced machine learning responsible governance cybersecurity professional digital skills training",
  },
  {
    title: "Admissions",
    path: "/admissions",
    summary: "Find application details, entry requirements and frequently asked questions.",
    content: "admissions apply application requirements documents FAQs enrol enroll registration",
  },
  {
    title: "College Shop",
    path: "/shop",
    summary: "Browse apparel, technology, stationery and other products.",
    content: "shop store products hoodie apparel laptop accessories USB mouse notebook water bottle",
  },
  {
    title: "Resources",
    path: "/resources",
    summary: "Explore curriculum maps, virtual labs, library resources and external learning links.",
    content: "resources curriculum maps virtual labs library books research github freecodecamp coding network simulator cybersecurity range",
  },
  {
    title: "Contact",
    path: "/contact",
    summary: "Get in touch with Kustawi, find our locations and learn about support services.",
    content: "contact address Harare Zimbabwe phone email support help desk student wellness",
  },
  {
    title: "News & Updates",
    path: "/news",
    summary: "Read institute announcements, industry trends and alumni stories.",
    content: "news updates announcements open day hackathon AI cybersecurity alumni stories events registration semester",
  },
  {
    title: "Team",
    path: "/team",
    summary: "Meet the people behind Kustawi Institute of Technology.",
    content: "team staff faculty leadership people",
  },
];

const Search = () => {
  const [searchParams] = useSearchParams();
  const query = (searchParams.get("q") ?? "").trim();
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const results = terms.length
    ? searchEntries
        .map((entry) => ({
          ...entry,
          score: terms.reduce(
            (score, term) =>
              score + (entry.title.toLowerCase().includes(term) ? 2 : 0) + (entry.content.toLowerCase().includes(term) ? 1 : 0),
            0,
          ),
        }))
        .filter((entry) => entry.score > 0)
        .sort((a, b) => b.score - a.score)
    : [];

  return (
    <section className="container mx-auto min-h-[50vh] px-4 py-12 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 flex items-center gap-3">
          <SearchIcon className="h-7 w-7 text-secondary" aria-hidden="true" />
          <h1 className="font-display text-3xl font-bold text-primary sm:text-4xl">Search the site</h1>
        </div>

        {query ? (
          <>
            <p className="mb-6 text-muted-foreground">
              {results.length
                ? `${results.length} result${results.length === 1 ? "" : "s"} for “${query}”`
                : `No results found for “${query}”.`}
            </p>
            {results.length ? (
              <ul className="space-y-4">
                {results.map((result) => (
                  <li key={result.path} className="rounded-lg border border-border bg-white p-5 shadow-sm">
                    <Link to={result.path} className="font-display text-xl font-semibold text-secondary hover:underline">
                      {result.title}
                    </Link>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{result.summary}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">
                Try a different keyword, or browse our <Link to="/programs" className="text-secondary underline">professional courses</Link>.
              </p>
            )}
          </>
        ) : (
          <p className="text-muted-foreground">Enter a search term in the bar above to find pages and topics.</p>
        )}
      </div>
    </section>
  );
};

export default Search;
