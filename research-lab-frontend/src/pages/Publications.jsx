import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../api/axios";
import { ToastContainer, toast } from "react-toastify";

export default function Publications() {
  const { t } = useTranslation();
  const location = useLocation();
  const [publications, setPublications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTeam, setSelectedTeam] = useState("");
  const [selectedTheme, setSelectedTheme] = useState("");
  const [selectedYear, setSelectedYear] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [highlightId, setHighlightId] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const highlight = params.get("highlight");
    if (highlight) setHighlightId(highlight);
  }, [location]);

  useEffect(() => {
    const fetchPublications = async () => {
      try {
        setLoading(true);
        const { data } = await api.get("/publications");
        // Filter only approved publications (handle both Approved and approved)
        const approvedPubs = data.filter(pub => 
          pub.status?.toLowerCase() === "approved" || 
          pub.Status?.toLowerCase() === "approved"
        );
        
        // Map backend data to frontend format
        const mappedData = approvedPubs.map(pub => ({
          ...pub,
          id: pub._id,
          title: pub.title || pub.Title || "Untitled Publication",
          year: pub.year || pub.Year || new Date().getFullYear(),
          authors: Array.isArray(pub.authors) 
            ? pub.authors.map(a => typeof a === 'object' ? a.fullName : a)
            : (pub.Authors ? (Array.isArray(pub.Authors) ? pub.Authors : [pub.Authors]) : ["Anonymous"]),
          team: pub.team?.teamName || pub.teamTag || "General Research",
          themes: Array.isArray(pub.tags) ? pub.tags.map(tag => String(tag).toUpperCase()) : [],
          pdfLink: pub.pdfLink || pub.PDF_Link || "#"
        }));
        setPublications(mappedData);
      } catch (err) {
        console.error("Fetch publications error:", err);
        setError("Failed to load publications.");
        toast.error("Failed to load publications");
      } finally {
        setLoading(false);
      }
    };

    fetchPublications();
  }, []);

  const teams = Array.from(new Set(publications.map(pub => pub.team))).filter(Boolean).sort();
  const themes = Array.from(new Set(publications.flatMap(pub => pub.themes))).filter(Boolean).sort();
  const years = [2026, 2025, 2024, 2023, 2022, 2021, 2020];

  const filteredPublications = publications.filter(pub => {
    const matchesSearch = pub.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pub.authors.some(a => a.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesTeam = !selectedTeam || pub.team === selectedTeam;
    const matchesTheme = !selectedTheme || pub.themes.includes(selectedTheme);
    const matchesYear = !selectedYear || pub.year.toString() === selectedYear;
    return matchesSearch && matchesTeam && matchesTheme && matchesYear;
  });

  const pageSize = 5;
  const totalPages = Math.max(1, Math.ceil(filteredPublications.length / pageSize));
  const displayedPublications = filteredPublications.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedTeam, selectedTheme, selectedYear, publications.length]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const getPageButtons = () => {
    const pages = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i += 1) {
        pages.push(i);
      }
    } else {
      pages.push(1);
      if (currentPage > 4) {
        pages.push("start-ellipsis");
      }
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);
      for (let i = start; i <= end; i += 1) {
        pages.push(i);
      }
      if (currentPage < totalPages - 3) {
        pages.push("end-ellipsis");
      }
      pages.push(totalPages);
    }
    return pages;
  };

  return (
    <>
      <Navbar />
      <main className="flex-grow pt-24 pb-12 px-8 max-w-screen-2xl mx-auto w-full flex gap-12 bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
        {/* Sidebar Filters */}
        <aside className="w-64 flex-shrink-0 space-y-10 hidden md:block bg-slate-50 dark:bg-slate-900 rounded-xl p-6 shadow-md border border-slate-200 dark:border-slate-800 h-fit sticky top-24">
          <div className="space-y-6">
            <h3 className="font-sans text-[11px] font-bold text-blue-900 dark:text-sky-400 uppercase tracking-wider opacity-80">{t("sidebar.filters")}</h3>

            {/* Year Filter - Publisher Details */}
            <div className="space-y-3">
              <label className="font-sans text-[10px] font-bold uppercase tracking-widest text-secondary dark:text-slate-400 flex items-center gap-2 opacity-70">
                <span className="material-symbols-outlined text-base">business</span>
                {t("sidebar.year")}
              </label>
              <div className="space-y-2">
                {years.map(year => (
                  <label key={year} className="flex items-center group cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedYear === year.toString()}
                      onChange={(e) => setSelectedYear(e.target.checked ? year.toString() : "")}
                      className="rounded border-slate-300 dark:border-slate-700 text-blue-600 focus:ring-blue-500 mr-3 h-4 w-4 bg-slate-50 dark:bg-slate-800"
                    />
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300 group-hover:text-blue-600 dark:group-hover:text-sky-400">{year}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Team Filter - Categorization */}
            <div className="space-y-3">
              <label className="font-sans text-[10px] font-bold uppercase tracking-widest text-secondary dark:text-slate-400 flex items-center gap-2 opacity-70">
                <span className="material-symbols-outlined text-base">group</span>
                {t("sidebar.team")}
              </label>
              <div className="flex flex-wrap gap-2">
                {teams.map(team => (
                  <button
                    key={team}
                    onClick={() => setSelectedTeam(selectedTeam === team ? "" : team)}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${selectedTeam === team
                        ? "bg-blue-600 text-white"
                        : "bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700"
                      }`}
                  >
                    {team}
                  </button>
                ))}
              </div>
            </div>

            {/* Theme Filter - Categorization */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label className="font-sans text-[10px] font-bold uppercase tracking-widest text-secondary dark:text-slate-400 flex items-center gap-2 opacity-80">
                  <span className="material-symbols-outlined text-base">tag</span>
                  {t("sidebar.theme")}
                </label>
                <button
                  type="button"
                  onClick={() => setSelectedTheme("")}
                  className="text-[10px] font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  Clear
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {themes.map(theme => (
                  <button
                    key={theme}
                    onClick={() => setSelectedTheme(selectedTheme === theme ? "" : theme)}
                    className={`w-full text-left px-3 py-2 rounded-2xl text-xs font-semibold transition-all duration-150 border ${selectedTheme === theme
                        ? "bg-emerald-600 border-emerald-600 text-white shadow-sm"
                        : "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                      }`}
                  >
                    {theme}
                  </button>
                ))}
              </div>
            </div>

            {/* Author Filter - Document Info */}
            <div className="space-y-3">
              <label className="font-sans text-[10px] font-bold uppercase tracking-widest text-secondary dark:text-slate-400 flex items-center gap-2 opacity-70">
                <span className="material-symbols-outlined text-base">person</span>
                {t("sidebar.author")}
              </label>
              <input
                type="text"
                placeholder="Search by author..."
                className="w-full text-xs bg-slate-50 dark:bg-slate-800 border-none rounded-lg px-3 py-2 focus:ring-2 focus:ring-sky-400 dark:text-slate-100"
              />
            </div>

            {/* Clear Filter Button */}
            <button
              onClick={() => {
                setSelectedTeam("");
                setSelectedTheme("");
                setSelectedYear("");
                setSearchQuery("");
              }}
              className="w-full px-4 py-2 bg-blue-100 dark:bg-slate-800 text-blue-700 dark:text-sky-400 rounded-lg text-xs font-bold hover:bg-blue-200 dark:hover:bg-slate-700 transition-colors"
            >
              {t("sidebar.clear")}
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <section className="flex-grow space-y-8">
          <div className="flex justify-between items-end">
            <div>
              <h1 className="font-sans text-3xl md:text-4xl font-bold text-primary dark:text-slate-100 leading-tight">
                {t("publications.archive_title")}
              </h1>
              <p className="text-secondary dark:text-slate-400 mt-2 text-sm md:text-base">
                {t("publications.archive_subtitle")} - {filteredPublications.length} {t("publications.count")}
              </p>
              <div className="mt-4 flex flex-wrap gap-4 text-xs text-secondary dark:text-slate-500">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-base">article</span>
                  <span>Document Info: Title & Authors</span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-base">link</span>
                  <span>Access Links: PDF Downloads</span>
                </div>

              </div>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder={t("sidebar.search_placeholder")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="px-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm focus:ring-2 focus:ring-sky-400 dark:text-slate-100 outline-none transition-all"
              />
            </div>
          </div>

          {/* Publication Cards */}
          <div className="grid gap-6">
            {displayedPublications.map(pub => (
              <article
                key={pub.id}
                id={pub.id}
                className={`bg-slate-50 dark:bg-slate-900 p-8 rounded-xl group transition-all hover:shadow-lg border border-slate-200 dark:border-slate-800 hover:border-sky-400 ${
                  highlightId === pub.id ? "ring-2 ring-sky-400 shadow-xl border-sky-400 scale-[1.02]" : ""
                }`}
              >
                {/* Header with Publisher Info */}
                <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-200 dark:border-slate-800">
                  <div className="flex items-center gap-4">
                    <div className="bg-blue-100 dark:bg-blue-900/30 px-3 py-1 rounded-lg">
                      <span className="text-blue-900 dark:text-sky-400 text-sm font-bold uppercase tracking-wider">
                        {pub.journal || pub.conference}
                      </span>
                    </div>
                    <div className="text-secondary dark:text-slate-400 text-sm font-medium">
                      {pub.year}
                    </div>
                  </div>
                  <div className="text-xs text-secondary dark:text-slate-500 font-medium">
                    ID: {pub.id}
                  </div>
                </div>

                <div className="flex justify-between items-start gap-8">
                  <div className="space-y-4 flex-grow">
                    {/* Document Info Section */}
                    <div className="space-y-2">
                      <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500">Document Info</h3>
                      <h2 className="font-sans text-2xl font-bold text-primary dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-sky-400 transition-colors leading-snug">
                        {pub.title}
                      </h2>
                      <p className="text-slate-600 dark:text-slate-400 font-medium text-sm">
                        <span className="font-semibold text-slate-800 dark:text-slate-200">Authors:</span> {pub.authors.join(", ")}
                      </p>
                    </div>

                    {/* Categorization Section */}
                    <div className="space-y-2">
                      <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500">Categorization</h3>
                      <div className="flex flex-wrap gap-2">
                        <span className="bg-blue-600 text-white px-3 py-1 rounded-full text-xs font-bold">
                          {pub.team}
                        </span>
                        {pub.themes.map((theme, idx) => (
                          <span
                            key={idx}
                            className="bg-blue-100 dark:bg-slate-800 text-blue-800 dark:text-sky-300 px-3 py-1 rounded-full text-xs font-medium"
                          >
                            {theme}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Additional Info */}
                    <div className="flex items-center gap-6 text-xs text-slate-500 font-medium flex-wrap pt-2 border-t border-slate-200 dark:border-slate-800">
                    </div>
                  </div>

                  {/* Access Links Section */}
                  <div className="flex flex-col gap-3 w-48 shrink-0">
                    <div className="space-y-2">
                      <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-500 opacity-60">Access Link</h3>
                      <a
                        href={pub.pdfLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2 text-white bg-blue-900 dark:bg-sky-600 px-4 py-3 rounded-lg text-sm font-bold transition-all hover:opacity-90 w-full"
                      >
                        <span className="material-symbols-outlined text-lg">picture_as_pdf</span>
                        {t("common.view_pdf")}
                      </a>
                    </div>

                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center pt-8">
              <nav className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className={`w-10 h-10 flex items-center justify-center rounded-full transition-colors ${currentPage === 1 ? "cursor-not-allowed bg-slate-100 dark:bg-slate-800 text-slate-400" : "hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400"}`}
                >
                  <span className="material-symbols-outlined">chevron_left</span>
                </button>
                {getPageButtons().map((page, index) => (
                  typeof page === "string" ? (
                    <span key={`${page}-${index}`} className="px-3 text-secondary">…</span>
                  ) : (
                    <button
                      key={page}
                      type="button"
                      onClick={() => setCurrentPage(page)}
                      className={`w-10 h-10 flex items-center justify-center rounded-full font-bold text-sm transition-colors ${currentPage === page ? "bg-blue-900 text-white dark:bg-sky-600" : "hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400"}`}
                    >
                      {page}
                    </button>
                  )
                ))}
                <button
                  type="button"
                  onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className={`w-10 h-10 flex items-center justify-center rounded-full transition-colors ${currentPage === totalPages ? "cursor-not-allowed bg-slate-100 dark:bg-slate-800 text-slate-400" : "hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400"}`}
                >
                  <span className="material-symbols-outlined">chevron_right</span>
                </button>
              </nav>
            </div>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}