import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import labImage from "../assets/lab.jpg";
import Scientist from "../assets/scientist.png";
import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function Home() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [news, setNews] = useState([]);
  const [recentPublications, setRecentPublications] = useState([]);
  const [stats, setStats] = useState({ teams: 0, publications: 0, projects: 28 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        setLoading(true);
        const [newsRes, pubRes, teamRes] = await Promise.all([
          api.get("/news"),
          api.get("/publications"),
          api.get("/teams")
        ]);

        const allNews = newsRes.data || [];
        const allPubs = (pubRes.data || []).filter(p => 
          p.status?.toLowerCase() === "approved" || 
          p.Status?.toLowerCase() === "approved" ||
          !p.status
        );
        const allTeams = teamRes.data || [];

        setNews(allNews.slice(0, 3)); 
        setRecentPublications(allPubs.slice(0, 3));
        setStats({
          teams: allTeams.length,
          publications: allPubs.length,
          projects: 28 // Placeholder
        });
      } catch (err) {
        console.error("Error fetching home data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  return (
    <>
      <Navbar />

      {/* HERO SECTION */}
      <section className="relative px-8 py-20 pt-32 max-w-screen-2xl mx-auto overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">

          {/* LEFT */}
          <div className="lg:col-span-7 z-10">
            <span className="text-xs uppercase tracking-wider text-blue-600 font-semibold mb-4 block font-sans">
              {t("hero.badge")}
            </span>

            <h1 className="text-4xl md:text-5xl lg:text-6xl text-blue-950 dark:text-slate-100 leading-[1.1] mb-6 font-heading font-bold max-w-4xl">
              {t("hero.title")}<span className="text-blue-600 dark:text-sky-400 italic">{t("hero.accent")}</span>
            </h1>

            <p className="text-lg text-gray-600 dark:text-slate-400 mb-8 max-w-xl font-sans font-light leading-relaxed">
              {t("hero.description")}
            </p>

            <div className="flex flex-wrap gap-4">
              <button 
                onClick={() => navigate('/teams')}
                className="bg-gradient-to-r from-blue-900 to-blue-800 dark:from-sky-600 dark:to-sky-500 text-white px-8 py-4 rounded-xl font-sans font-semibold hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex items-center gap-2 group"
              >
                {t("hero.explore")}
                <span className="group-hover:translate-x-1 transition-transform rtl:rotate-180">→</span>
              </button>

              <button 
                onClick={() => navigate('/publications')}
                className="border-2 border-blue-200 dark:border-slate-700 text-blue-900 dark:text-sky-400 px-8 py-4 rounded-xl font-sans font-semibold hover:bg-blue-50 dark:hover:bg-slate-800 transition-all duration-300"
              >
                {t("hero.browse")}
              </button>
            </div>

            {/* STATS ROW */}
            <div className="grid grid-cols-3 gap-6 mt-16 pt-12 border-t border-gray-200 dark:border-slate-800">
              <div className="text-center">
                <p className="text-4xl font-heading font-bold text-blue-900 dark:text-sky-400">{stats.teams}</p>
                <p className="text-sm text-gray-600 dark:text-slate-400 font-sans mt-2 uppercase tracking-wider">{t("hero.stats.teams")}</p>
              </div>
              <div className="text-center">
                <p className="text-4xl font-heading font-bold text-blue-900 dark:text-sky-400">{stats.publications}+</p>
                <p className="text-sm text-gray-600 dark:text-slate-400 font-sans mt-2 uppercase tracking-wider">{t("hero.stats.publications")}</p>
              </div>
              <div className="text-center">
                <p className="text-4xl font-heading font-bold text-blue-900 dark:text-sky-400">{stats.projects}</p>
                <p className="text-sm text-gray-600 dark:text-slate-400 font-sans mt-2 uppercase tracking-wider">{t("hero.stats.projects")}</p>
              </div>
            </div>
          </div>

          {/* RIGHT */}
          <div className="lg:col-span-5 relative">
            <div className="relative aspect-square rounded-3xl overflow-hidden bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-slate-800 dark:to-slate-900 border border-blue-100 dark:border-slate-700 shadow-2xl">
              <img
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                alt="Modern research laboratory"
                src={labImage}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-blue-900/30 via-transparent to-transparent"></div>

              {/* FLOATING BADGE */}
              <div className="absolute -bottom-4 -right-4 w-32 h-32 bg-cyan-400 rounded-full opacity-20 blur-3xl"></div>
            </div>
          </div>

        </div>

        <div className="absolute top-0 right-0 -z-10 w-1/3 h-full bg-gradient-to-l from-blue-50 to-transparent dark:from-slate-900 skew-x-12 opacity-50"></div>
      </section>

      {/* LABORATORY IDENTITY */}
      <section className="py-24 px-8 bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-slate-950">
        <div className="max-w-screen-2xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl text-blue-950 dark:text-slate-100 mb-4 font-heading font-bold">
              {t("identity.title")}
            </h2>
            <p className="text-gray-600 dark:text-slate-400 font-sans text-lg font-light max-w-2xl mx-auto">
              {t("identity.subtitle")}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* MISSION */}
            <div className="bg-slate-50 dark:bg-slate-800 p-8 rounded-3xl shadow-lg border border-slate-200 dark:border-slate-700 hover:shadow-xl transition-all duration-300">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-2xl flex items-center justify-center mb-6">
                <span className="material-symbols-outlined text-white text-2xl">target</span>
              </div>
              <h3 className="text-2xl font-heading font-bold text-blue-950 dark:text-slate-100 mb-4">{t("identity.mission.title")}</h3>
              <p className="text-slate-600 dark:text-slate-400 font-sans leading-relaxed">
                {t("identity.mission.text")}
              </p>
            </div>

            {/* VISION */}
            <div className="bg-slate-50 dark:bg-slate-800 p-8 rounded-3xl shadow-lg border border-slate-200 dark:border-slate-700 hover:shadow-xl transition-all duration-300">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-400 rounded-2xl flex items-center justify-center mb-6">
                <span className="material-symbols-outlined text-white text-2xl">visibility</span>
              </div>
              <h3 className="text-2xl font-heading font-bold text-blue-950 dark:text-slate-100 mb-4">{t("identity.vision.title")}</h3>
              <p className="text-slate-600 dark:text-slate-400 font-sans leading-relaxed">
                {t("identity.vision.text")}
              </p>
            </div>

            {/* CORE RESEARCH AXES */}
            <div className="bg-slate-50 dark:bg-slate-800 p-8 rounded-3xl shadow-lg border border-slate-200 dark:border-slate-700 hover:shadow-xl transition-all duration-300">
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-teal-400 rounded-2xl flex items-center justify-center mb-6">
                <span className="material-symbols-outlined text-white text-2xl">science</span>
              </div>
              <h3 className="text-2xl font-heading font-bold text-blue-950 dark:text-slate-100 mb-4">{t("identity.axes.title")}</h3>
              <ul className="text-slate-600 dark:text-slate-400 font-sans space-y-2">
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-sky-500 rounded-full"></span>
                  {t("identity.axes.list.0")}
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                  {t("identity.axes.list.1")}
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
                  {t("identity.axes.list.2")}
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                  {t("identity.axes.list.3")}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* NEWS SECTION */}
      <section className="bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 py-24 px-8">
        <div className="max-w-screen-2xl mx-auto">

          <div className="flex justify-between items-end mb-16">
            <div>
              <h2 className="text-4xl md:text-5xl text-blue-950 dark:text-slate-100 mb-3 font-heading font-bold">
                {t("news.title")}
              </h2>
              <p className="text-gray-600 dark:text-slate-400 font-sans text-lg font-light">
                {t("news.subtitle")}
              </p>
            </div>

            <a href="/news" className="text-blue-900 dark:text-sky-400 font-sans font-semibold flex gap-2 items-center hover:text-blue-600 dark:hover:text-sky-300 transition-colors group hidden md:flex">
              {t("news.viewAll")}
              <span className="group-hover:translate-x-1 transition-transform rtl:rotate-180">→</span>
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

            {/* MAIN NEWS */}
            <div 
              onClick={() => navigate('/news')}
              className="md:col-span-2 relative rounded-3xl overflow-hidden group cursor-pointer h-[500px]"
            >
              <img
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                src={news[0]?.Image || news[0]?.image || Scientist}
                alt={news[0]?.Headline || news[0]?.headline || "News"}
              />

              <div className="absolute inset-0 bg-gradient-to-t from-blue-950/95 via-blue-950/40 to-transparent" />

              <div className="absolute bottom-0 left-0 right-0 p-8 md:p-12">
                <span className="inline-block bg-gradient-to-r from-cyan-400 to-blue-300 text-blue-950 px-4 py-2 rounded-full text-xs font-sans font-bold mb-6 shadow-lg">
                  {news[0]?.Category || news[0]?.category || t("news.award")}
                </span>

                <h3 className="text-3xl md:text-4xl text-white font-heading font-bold mb-2">
                  {news[0]?.Headline || news[0]?.headline || "Quantum Neural Networks Breakthrough"}
                </h3>

                <p className="text-gray-100 font-sans text-lg font-light">
                  {(news[0]?.FullStory || news[0]?.fullStory || news[0]?.Description || news[0]?.description)?.substring(0, 100) || "New paradigm in machine learning ethics and computational efficiency."}...
                </p>
              </div>
            </div>

            {/* SIDE NEWS */}
            <div className="grid grid-rows-2 gap-6">
              {news.slice(1, 3).map((item, idx) => (
                <div 
                  key={idx} 
                  onClick={() => navigate('/news')}
                  className={`${idx === 1 ? 'bg-gradient-to-br from-blue-900 to-blue-800 text-white' : 'bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700'} p-8 rounded-3xl hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer`}
                >
                  <span className={`text-xs ${idx === 1 ? 'text-blue-200' : 'text-blue-600 dark:text-sky-400'} font-sans font-semibold uppercase tracking-wider`}>📅 {new Date(item.Date || item.date).toLocaleDateString()}</span>
                  <h4 className={`text-2xl ${idx === 1 ? 'text-white' : 'text-blue-950 dark:text-slate-100'} font-heading font-bold mt-4`}>
                    {item.Headline || item.headline}
                  </h4>
                  <p className={`text-sm mt-2 ${idx === 1 ? 'text-blue-100' : 'text-slate-600 dark:text-slate-400'}`}>{(item.FullStory || item.fullStory || item.Description || item.description)?.substring(0, 60)}...</p>
                </div>
              ))}
            </div>

          </div>
        </div>
      </section>

      {/* PUBLICATIONS */}
      <section className="py-24 px-8 max-w-screen-2xl mx-auto">
        <h2 className="text-4xl md:text-5xl text-blue-950 dark:text-slate-100 mb-4 font-heading font-bold">
          {t("publications.title")}
        </h2>
        <p className="text-gray-600 dark:text-slate-400 font-sans text-lg mb-12 font-light">
          {t("publications.subtitle")}
        </p>

        <div className="space-y-8">
          {recentPublications.map((pub, idx) => (
            <div 
              key={idx} 
              onClick={() => navigate('/publications')}
              className="flex gap-6 md:gap-8 group pb-8 border-b border-gray-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-sky-400 transition-colors cursor-pointer"
            >
              <div className="w-1.5 bg-gradient-to-b from-cyan-400 to-blue-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-full"></div>
              <div className="flex-grow">
                <h3 className="text-xl md:text-2xl font-heading font-bold text-blue-950 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-sky-400 transition-colors">
                  {pub.Title || pub.title}
                </h3>
                <p className="text-gray-600 dark:text-slate-400 font-sans text-sm mt-3 font-light">
                  {t("publications.published_in")} <span className="italic font-semibold text-gray-700 dark:text-slate-300">{pub.Publisher || pub.publisher || pub.Journal || pub.conference || "Scientific Archive"}</span> • {pub.Year || pub.year}
                </p>
              </div>
              <span className="hidden md:block text-blue-600 dark:text-sky-400 group-hover:translate-x-2 transition-transform">→</span>
            </div>
          ))}
        </div>
      </section>

      {/* DISCOVER WITH US */}
      <section className="px-8 py-24">
        <div className="bg-gradient-to-br from-blue-950 via-blue-900 to-blue-800 text-white p-12 md:p-20 rounded-3xl max-w-screen-2xl mx-auto shadow-2xl border border-blue-700/50">
          <div className="max-w-2xl">
            <h2 className="font-heading text-5xl md:text-6xl mb-6 font-bold">
              Discover With Us
            </h2>

            <p className="text-blue-100 font-sans text-lg mb-10 font-light leading-relaxed">
              Join our journey of innovation and discovery. Explore the latest breakthroughs, research insights, and groundbreaking developments from our laboratory.
            </p>

            <button
              onClick={() => navigate('/news')}
              className="bg-gradient-to-r from-cyan-400 to-blue-300 dark:from-sky-500 dark:to-sky-400 text-blue-950 dark:text-slate-900 px-8 py-4 rounded-xl font-sans font-bold hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
            >
              Explore News & Updates
            </button>
          </div>

          {/* DECORATIVE ELEMENTS */}
          <div className="absolute top-20 right-0 w-64 h-64 bg-cyan-400 rounded-full opacity-10 blur-3xl -z-10"></div>
        </div>
      </section>

      <Footer />
    </>
  );
}
