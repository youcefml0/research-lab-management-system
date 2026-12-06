import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../api/axios";

export default function News() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const { data } = await api.get("/news");
        setNews(data);
      } catch (error) {
        console.error("Failed to fetch news", error);
      } finally {
        setLoading(false);
      }
    };
    fetchNews();
  }, []);

  const featuredNews = news[0];
  const otherNews = news.slice(1);

  return (
    <>
      <Navbar />
      <main className="pt-24 pb-20 px-6 min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
        <div className="max-w-7xl mx-auto">
          {/* Page Header */}
          <header className="mb-16">
            <div className="flex items-center gap-3 mb-4">
              <span className="h-[2px] w-12 bg-cyan-400"></span>
              <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-blue-600 dark:text-sky-400 opacity-80">News</span>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-sans font-light text-blue-950 dark:text-slate-100 tracking-tight leading-none">
              News
            </h1>
          </header>

          {/* Featured News Section */}
          {featuredNews && (
            <section className="mb-20">
              <div className="relative group overflow-hidden rounded-xl bg-slate-50 dark:bg-slate-900 flex flex-col lg:flex-row items-stretch transition-all duration-500 hover:shadow-2xl hover:shadow-blue-950/5">
                <div className="lg:w-3/5 h-[400px] lg:h-auto overflow-hidden">
                  <img
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    alt={featuredNews.headline}
                    src={featuredNews.image || "https://images.unsplash.com/photo-1519389403723-8fb761d15291?auto=format&fit=crop&q=80&w=2070"}
                  />
                </div>
                <div className="lg:w-2/5 p-8 lg:p-12 flex flex-col justify-center bg-blue-50 dark:bg-slate-800">
                  <div className="flex items-center gap-4 mb-6">
                    <span className="px-4 py-1 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-900 dark:text-sky-400 text-[10px] font-bold uppercase tracking-widest">{t("news_page.breakthrough")}</span>
                    <span className="text-blue-600 dark:text-sky-400 text-xs font-medium">{new Date(featuredNews.date).toLocaleDateString()}</span>
                  </div>
                  <h2 className="text-3xl lg:text-4xl font-sans font-bold text-blue-950 dark:text-slate-100 mb-6 leading-tight">
                    {featuredNews.headline}
                  </h2>
                  <p className="text-blue-700 dark:text-slate-400 leading-relaxed mb-8 font-sans text-lg line-clamp-3">
                    {featuredNews.fullStory}
                  </p>
                  <div className="mt-auto">
                    <a className="inline-flex items-center gap-2 text-blue-900 dark:text-sky-400 font-bold text-sm group/btn hover:text-blue-600 dark:hover:text-sky-300 transition-colors" href="#">
                      {t("news_page.explore")}
                      <span className="transition-transform group-hover/btn:translate-x-1 rtl:rotate-180">→</span>
                    </a>
                  </div>
                </div>
                <div className="absolute left-0 top-0 h-full w-1.5 bg-gradient-to-b from-blue-900 to-cyan-400 dark:from-sky-600 dark:to-cyan-400"></div>
              </div>
            </section>
          )}

          {/* News Grid */}
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {otherNews.map((article, index) => (
              <article key={article._id || index} className="flex flex-col bg-blue-50 dark:bg-slate-900 rounded-xl overflow-hidden transition-all duration-300 hover:-translate-y-2 hover:shadow-lg border border-blue-100 dark:border-slate-800">
                <div className="h-56 overflow-hidden">
                  <img
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    alt={article.headline}
                    src={article.image || "https://images.unsplash.com/photo-1519389403723-8fb761d15291?auto=format&fit=crop&q=80&w=2070"}
                  />
                </div>
                <div className="p-8 flex flex-col flex-grow">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-blue-600 dark:text-sky-400">Insights</span>
                    <span className="text-[11px] text-gray-500 dark:text-slate-500">{new Date(article.date).toLocaleDateString()}</span>
                  </div>
                  <h3 className="text-xl font-sans font-bold text-blue-950 dark:text-slate-100 mb-4 leading-snug">{article.headline}</h3>
                  <p className="text-blue-700 dark:text-slate-400 text-sm leading-relaxed mb-6 font-sans line-clamp-3">
                    {article.fullStory}
                  </p>
                  <div className="mt-auto pt-4 border-t border-gray-200 dark:border-slate-800">
                    <a className="text-cyan-400 dark:text-sky-400 text-xs font-bold uppercase tracking-widest hover:text-blue-600 dark:hover:text-sky-300 transition-colors" href="#">{t("news_page.read_archive")}</a>
                  </div>
                </div>
              </article>
            ))}

          </section>


          {/* Newsletter Subscription */}
          <section className="mt-32 p-12 rounded-2xl bg-blue-50 dark:bg-slate-900 flex flex-col md:flex-row items-center justify-between gap-12 border border-blue-200 dark:border-slate-800 transition-colors">
            <div className="max-w-md">
              <h3 className="text-3xl font-sans text-blue-950 dark:text-slate-100 mb-4">Explore teams and publications.</h3>
              <p className="text-blue-700 dark:text-slate-400 text-sm font-sans">Discover the latest work from research teams and see the publications they are sharing across the lab.</p>
            </div>
            <div className="w-full md:w-auto">
              <button onClick={() => navigate('/')} className="bg-blue-900 dark:bg-sky-600 text-white px-8 py-4 rounded-md font-bold text-xs uppercase tracking-widest hover:bg-blue-800 dark:hover:bg-sky-500 transition-colors">
                Explore More
              </button>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
