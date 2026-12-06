import { NavLink, Link, useNavigate } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import { useTheme } from "../contexts/ThemeContext";
import { useTranslation } from "react-i18next";
import { useAuth } from "../contexts/AuthContext";
import lightLogo from "../assets/light.png";
import darkLogo from "../assets/dark.png";

export default function Navbar() {
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const langRef = useRef(null);

  const languages = [
    { code: "en", name: "English", flag: "🇺🇸" },
    { code: "ar", name: "العربية", flag: "🇸🇦" },
    { code: "fr", name: "Français", flag: "🇫🇷" },
  ];

  const currentLanguage = languages.find((l) => l.code === i18n.language) || languages[0];

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (langRef.current && !langRef.current.contains(event.target)) {
        setIsLangOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY > lastScrollY && currentScrollY > 100) {
        setIsVisible(false);
      } else {
        setIsVisible(true);
      }
      setLastScrollY(currentScrollY);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

  const changeLanguage = (code) => {
    i18n.changeLanguage(code);
    setIsLangOpen(false);
  };

  const baseLinks = [
    { name: t("nav.home"), path: "/" },
    { name: t("nav.teams"), path: "/teams" },
    { name: t("nav.publications"), path: "/publications" },
    { name: t("nav.news"), path: "/news" },
  ];

  const getNavLinks = () => {
    const links = [...baseLinks];
    if (user) {
      if (user.role === "Admin") {
        links.push({ name: t("nav.dashboard") || "Dashboard", path: "/dashboard" });
      } else if (["Professor", "Doctor", "PhD Student"].includes(user.role)) {
        links.push({ name: t("nav.my_dashboard") || "My Dashboard", path: "/researcher-dashboard" });
      }
    }
    return links;
  };

  const navLinks = getNavLinks();

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-[9999] border-b transition-all duration-300 ${isVisible ? "translate-y-0" : "-translate-y-full"
        } bg-white dark:bg-slate-950 border-gray-200 dark:border-slate-800`}
    >
      <div className="relative flex justify-between items-center py-3 px-4 sm:px-6 lg:px-8 max-w-screen-2xl mx-auto w-full">
        {/* Logo and desktop links */}
        <div className="flex items-center gap-5">
          <Link to="/" className="no-underline flex-shrink-0">
            <img src={theme === "light" ? lightLogo : darkLogo} alt="LabSpace logo" className="h-16 w-auto object-contain" />
          </Link>

          <div className="hidden lg:flex gap-4 xl:gap-6 items-center">
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                className={({ isActive }) =>
                  `relative text-[13px] xl:text-sm font-semibold transition-all duration-300 no-underline py-2 px-2 ${isActive
                    ? "text-blue-900 dark:text-sky-400"
                    : "text-gray-500 dark:text-slate-400 hover:text-blue-900 dark:hover:text-white"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {link.name}
                    {isActive && (
                      <div className="absolute bottom-[-10px] left-0 right-0 h-[2px] bg-blue-900 dark:bg-sky-400 rounded-t-full shadow-[0_-2px_10px_rgba(56,189,248,0.2)]" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        </div>

        {/* Desktop actions */}
        <div className="hidden lg:flex items-center gap-3 flex-shrink-0">
          {/* Language Selector */}
          <div className="relative" ref={langRef}>
            <button
              onClick={() => setIsLangOpen(!isLangOpen)}
              className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors group"
            >
              <span className="text-base">{currentLanguage.flag}</span>
              <span className="text-[13px] font-semibold text-gray-600 dark:text-slate-300 group-hover:text-blue-900 dark:group-hover:text-sky-400">
                {currentLanguage.code.toUpperCase()}
              </span>
              <span className={`material-symbols-outlined text-sm transition-transform duration-300 ${isLangOpen ? 'rotate-180' : ''}`}>
                keyboard_arrow_down
              </span>
            </button>

            {isLangOpen && (
              <div className="absolute top-full mt-2 right-0 bg-white dark:bg-slate-900 shadow-xl border border-gray-200 dark:border-slate-800 rounded-xl overflow-hidden min-w-[160px] animate-fade-in">
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => changeLanguage(lang.code)}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors hover:bg-gray-50 dark:hover:bg-slate-800 ${i18n.language === lang.code
                      ? "text-blue-900 dark:text-sky-400 bg-blue-50/50 dark:bg-sky-900/20"
                      : "text-gray-600 dark:text-slate-400"
                      }`}
                  >
                    <span className="text-lg">{lang.flag}</span>
                    {lang.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={toggleTheme}
            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors group"
            aria-label="Toggle Theme"
          >
            <span className="material-symbols-outlined text-gray-600 dark:text-slate-300 group-hover:text-blue-900 dark:group-hover:text-sky-400">
              {theme === "light" ? "dark_mode" : "light_mode"}
            </span>
          </button>

          {user ? (
            <div className="flex items-center gap-4">
              <span className="text-sm font-bold text-blue-900 dark:text-sky-400 flex items-center gap-2">
                <span className="material-symbols-outlined text-lg">account_circle</span>
                <span className="hidden sm:inline">{user.fullName}</span>
              </span>
              <button
                onClick={logout}
                className="bg-red-600 dark:bg-red-500 text-white px-4 py-2 rounded-lg text-[13px] font-bold no-underline hover:bg-red-700 transition-all shadow-md active:scale-95 whitespace-nowrap"
              >
                {t("nav.logout") || "Logout"}
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="bg-blue-900 dark:bg-sky-500 text-white px-4 py-2 rounded-lg text-[13px] font-bold no-underline hover:bg-blue-800 dark:hover:bg-sky-400 transition-all shadow-md active:scale-95 whitespace-nowrap"
            >
              {t("nav.login")}
            </Link>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setIsMenuOpen((prev) => !prev)}
          className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
          aria-label="Toggle navigation menu"
        >
          <span className="material-symbols-outlined">{isMenuOpen ? 'close' : 'menu'}</span>
        </button>

        {/* Mobile menu */}
        {isMenuOpen && (
          <div className="lg:hidden absolute left-4 right-4 top-full mt-2 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-2xl p-4">
            <div className="flex flex-col gap-2">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsMenuOpen(false)}
                  className="block rounded-2xl px-4 py-3 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  {link.name}
                </Link>
              ))}
            </div>
            <div className="mt-4 border-t border-slate-200 dark:border-slate-800 pt-4 flex flex-col gap-3">
              <button
                onClick={() => setIsLangOpen((prev) => !prev)}
                className="flex items-center justify-between w-full rounded-2xl px-4 py-3 bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-100 transition-colors"
              >
                <span className="flex items-center gap-2">
                  <span>{currentLanguage.flag}</span>
                  {currentLanguage.code.toUpperCase()}
                </span>
                <span className="material-symbols-outlined text-sm">keyboard_arrow_down</span>
              </button>
              {isLangOpen && (
                <div className="flex flex-col gap-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3">
                  {languages.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => {
                        changeLanguage(lang.code);
                        setIsLangOpen(false);
                        setIsMenuOpen(false);
                      }}
                      className="w-full text-left rounded-xl px-3 py-2 text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      {lang.flag} {lang.name}
                    </button>
                  ))}
                </div>
              )}
              <button
                onClick={() => {
                  toggleTheme();
                  setIsMenuOpen(false);
                }}
                className="rounded-2xl bg-slate-100 dark:bg-slate-900 px-4 py-3 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
              >
                {theme === 'light' ? 'Switch to Dark' : 'Switch to Light'}
              </button>
              {user ? (
                <button
                  onClick={() => {
                    logout();
                    setIsMenuOpen(false);
                  }}
                  className="w-full rounded-2xl bg-red-600 text-white px-4 py-3 text-sm font-semibold hover:bg-red-700 transition-colors"
                >
                  {t('nav.logout') || 'Logout'}
                </button>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setIsMenuOpen(false)}
                  className="w-full inline-flex items-center justify-center rounded-2xl bg-blue-900 text-white px-4 py-3 text-sm font-semibold hover:bg-blue-800 transition-colors"
                >
                  {t('nav.login')}
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}

