import { useState, useEffect } from "react";
import { useLocation, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../api/axios";
import { useTranslation } from "react-i18next";

export default function Search() {
  const { t } = useTranslation();
  const location = useLocation();
  const query = new URLSearchParams(location.search).get("query") || "";

  const [results, setResults] = useState({ researchers: [], teams: [], publications: [], news: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchResults = async () => {
      if (!query) return;
      try {
        setLoading(true);
        const { data } = await api.get(`/search?query=${encodeURIComponent(query)}`);
        setResults(data.results || { researchers: [], teams: [], publications: [], news: [] });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, [query]);

  const hasResults = Object.values(results).some(arr => arr && arr.length > 0);

  return (
    <>
      <Navbar />
      <main className="pt-24 pb-20 px-8 min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
        <div className="max-w-6xl mx-auto">
          <header className="mb-12">
            <h1 className="text-4xl font-headline font-bold text-blue-950 dark:text-slate-100 mb-2">
              Search Results
            </h1>
            <p className="text-slate-500">
              Showing findings for: <span className="font-bold text-blue-600 dark:text-sky-400">"{query}"</span>
            </p>
          </header>

          {loading ? (
            <div className="flex justify-center py-20">
              <div className="animate-spin w-12 h-12 border-4 border-blue-900 border-t-transparent rounded-full font-bold"></div>
            </div>
          ) : !hasResults ? (
            <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-xl">
              <span className="material-symbols-outlined text-6xl text-slate-300 mb-4">search_off</span>
              <p className="text-slate-500 font-sans text-lg">We couldn't find anything matching your search.</p>
              <Link to="/" className="mt-6 inline-block text-blue-600 hover:underline">Return Home</Link>
            </div>
          ) : (
            <div className="space-y-16">
              {/* Researchers */}
              {results.researchers?.length > 0 && (
                <section>
                  <h2 className="text-2xl font-bold text-blue-950 dark:text-slate-100 mb-6 flex items-center gap-3">
                    <span className="material-symbols-outlined">person</span> Researchers
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {results.researchers.map(r => (
                      <div key={r._id} className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center gap-4 transition-all hover:shadow-lg">
                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold uppercase">
                          {(r.fullName || r.fullname || "R")[0]}
                        </div>
                        <div>
                          <h3 className="font-bold text-slate-900 dark:text-slate-100">{r.fullName || r.fullname}</h3>
                          <p className="text-xs text-slate-500">{r.role} • {r.affiliation || r.university}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Teams */}
              {results.teams?.length > 0 && (
                <section>
                  <h2 className="text-2xl font-bold text-blue-950 dark:text-slate-100 mb-6 flex items-center gap-3">
                    <span className="material-symbols-outlined">groups</span> Teams
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {results.teams.map(t => (
                      <Link to={`/team/${t._id}`} key={t._id} className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 transition-all hover:shadow-lg hover:border-blue-300">
                        <h3 className="font-bold text-slate-900 dark:text-slate-100 text-lg mb-2">{t.TeamName || t.teamName}</h3>
                        <p className="text-sm text-slate-500 line-clamp-2">{t.ResearchFocus || t.researchFocus}</p>
                      </Link>
                    ))}
                  </div>
                </section>
              )}

              {/* Publications */}
              {results.publications?.length > 0 && (
                <section>
                  <h2 className="text-2xl font-bold text-blue-950 dark:text-slate-100 mb-6 flex items-center gap-3">
                    <span className="material-symbols-outlined">menu_book</span> Publications
                  </h2>
                  <div className="space-y-4">
                    {results.publications.map(p => (
                      <div key={p._id} className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 transition-all hover:shadow-lg">
                        <h3 className="font-bold text-slate-900 dark:text-slate-100 mb-2">{p.Title || p.title}</h3>
                        <div className="flex gap-4 text-xs text-slate-500">
                          <span>{p.Year || p.year}</span>
                          <span>{p.Publisher || p.publisher || p.Journal || p.journal}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* News */}
              {results.news?.length > 0 && (
                <section>
                  <h2 className="text-2xl font-bold text-blue-950 dark:text-slate-100 mb-6 flex items-center gap-3">
                    <span className="material-symbols-outlined">newspaper</span> News
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {results.news.map(n => (
                      <div key={n._id} className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 transition-all hover:shadow-lg">
                        <h3 className="font-bold text-slate-900 dark:text-slate-100 mb-2">{n.Headline || n.headline}</h3>
                        <p className="text-sm text-slate-500 line-clamp-3">{n.FullStory || n.fullStory || n.Description || n.description}</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
