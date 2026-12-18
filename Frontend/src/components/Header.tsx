import { Link } from "react-router-dom";

const Header = () => (
  <header className="w-full bg-white py-3 px-4 border-b border-border">
    <div className="container mx-auto flex justify-center">
      <Link to="/" aria-label="Kustawi Institute of Technology home" className="inline-flex items-center justify-center hover:opacity-90 transition-opacity">
        <img src="/logo.png" alt="Kustawi Institute of Technology" className="h-20 sm:h-24 w-auto object-contain" />
      </Link>
    </div>
  </header>
);

export default Header;
