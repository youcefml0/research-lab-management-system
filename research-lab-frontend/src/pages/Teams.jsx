import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../api/axios";

export default function Teams() {
  const { t } = useTranslation();
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredTeams, setFilteredTeams] = useState([]);
  const [visibleCount, setVisibleCount] = useState(6);

  useEffect(() => {
    const fetchTeams = async () => {
      try {
        setLoading(true);
        const { data } = await api.get("/teams");
        if (!data || data.length === 0) {
          setTeams([]);
          setFilteredTeams([]);
          return;
        }

        const mappedTeams = data.map(team => ({
          id: team._id,
          teamName: team.teamName || team.TeamName || "Unnamed Team",
          researchFocus: team.researchFocus || team.ResearchFocus || "General Research",
          description: team.description || team.Description || team.fullStory || team.FullStory || `${team.teamName || team.TeamName} is a research division focusing on advanced studies.`,
          leader: team.leader?.fullName || team.LeaderName || "Lead Researcher",
          leaderTitle: team.leader?.role || team.LeaderTitle || "Principal Investigator",
          image: team.leader?.profilePicture || team.LeaderImage || "https://images.unsplash.com/photo-1519389403723-8fb761d15291?auto=format&fit=crop&q=80&w=2070",
          icon: team.icon || "biotech",
          members: (team.members?.length || 0) + (team.leader ? 1 : 0),
          structure: team.structure || [
            { role: "Faculty", count: team.leader ? 1 : 0 },
            { role: "Researchers", count: team.members?.length || 0 }
          ],
          tags: (team.researchFocus || team.ResearchFocus || "").split(",").map(t => t.trim()).filter(t => t !== "")
        }));
        setTeams(mappedTeams);
        setFilteredTeams(mappedTeams);
      } catch (err) {
        console.error("Fetch teams error:", err);
        setError("Could not load teams. Please ensure the backend is running at http://localhost:5000");
      } finally {
        setLoading(false);
      }
    };

    fetchTeams();
  }, []);

  // Calculate stats for the header
  const teamCount = teams.length;
  const facultyCount = teams.filter(t => t.leader).length; // Rough estimate

  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredTeams(teams);
    } else {
      const query = searchQuery.toLowerCase();
      const filtered = teams.filter(
        (team) =>
          team.teamName.toLowerCase().includes(query) ||
          team.researchFocus.toLowerCase().includes(query) ||
          team.leader.toLowerCase().includes(query)
      );
      setFilteredTeams(filtered);
    }
    setVisibleCount(6);
  }, [searchQuery, teams]);

  const displayedTeams = filteredTeams.slice(0, visibleCount);

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="pt-32 pb-20 text-center min-h-screen dark:bg-slate-950">
          <div className="animate-spin w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-slate-600 dark:text-slate-400">Loading Research Teams...</p>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="pt-28 pb-20 px-8 min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
        <div className="max-w-screen-2xl mx-auto bg-slate-50 dark:bg-slate-950 rounded-2xl shadow-md border border-slate-200 dark:border-slate-800 p-8">
          {error && (
            <div className="mb-8 p-4 bg-red-100 text-red-700 rounded-xl border border-red-200 text-center">
              {error}
            </div>
          )}
          {/* Hero Header with Search */}
          <header className="mb-16 relative p-8 bg-gradient-to-r from-primary-container/20 to-tertiary-container/20 dark:from-slate-800 dark:to-slate-900 rounded-2xl -mx-8 -mt-8 mb-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
              <div className="max-w-2xl">
                <span className="inline-block bg-surface-container-high dark:bg-slate-800 px-4 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest text-secondary dark:text-sky-400 mb-4 opacity-80">
                  {t("teams.hero_badge")}
                </span>
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-headline font-bold text-primary dark:text-slate-100 mb-6 leading-tight">
                  {t("teams.hero_title")}
                </h1>
                <p className="text-lg text-secondary dark:text-slate-400 max-w-xl">
                  {t("teams.hero_subtitle")}
                </p>
              </div>

              {/* Search Bar */}
              <div className="w-full md:w-96 group">
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline dark:text-slate-500">
                    search
                  </span>
                  <input
                    className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-sky-400 dark:focus:bg-slate-700 transition-all duration-300 dark:text-slate-100 dark:placeholder-slate-500 outline-none"
                    placeholder={t("teams.search_placeholder")}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Asymmetric Design Element */}
            <div className="absolute -right-12 top-0 opacity-5 pointer-events-none select-none">
              <span className="material-symbols-outlined text-[200px]" style={{ fontVariationSettings: "'wght' 200" }}>
                biotech
              </span>
            </div>
          </header>

          {/* TEAMS & MEMBERS HIERARCHY */}
          <section className="mb-16">
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-slate-800/50 dark:to-slate-900/50 rounded-2xl p-8 -mx-8 mb-8">
              <div className="text-center mb-8">
                <h2 className="text-3xl md:text-4xl font-headline font-bold text-primary dark:text-slate-100 mb-4">
                  {t("teams.hierarchy_title")}
                </h2>
                <p className="text-secondary dark:text-slate-400 font-sans text-lg">
                  {t("teams.hierarchy_subtitle")}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* RESEARCH TEAMS */}
                <div className="text-center">
                  <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <span className="material-symbols-outlined text-white text-3xl">groups</span>
                  </div>
                  <h3 className="text-xl font-headline font-bold text-primary dark:text-slate-100 mb-2">Research Teams</h3>
                  <p className="text-3xl font-bold text-blue-600 dark:text-sky-400 mb-2">{teamCount}</p>
                  <p className="text-secondary dark:text-slate-400 text-sm">Active multidisciplinary labs</p>
                  <div className="mt-4 space-y-1 text-xs text-secondary dark:text-slate-400">
                    {teams.slice(0, 4).map((t, i) => (
                      <p key={i}>• {t.teamName}</p>
                    ))}
                    {teams.length > 4 && <p>• ...and {teams.length - 4} more</p>}
                  </div>
                </div>

                {/* FACULTY */}
                <div className="text-center">
                  <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-400 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <span className="material-symbols-outlined text-white text-3xl">school</span>
                  </div>
                  <h3 className="text-xl font-headline font-bold text-primary dark:text-slate-100 mb-2">{t("teams.faculty")}</h3>
                  <p className="text-3xl font-bold text-purple-600 dark:text-purple-400 mb-2">{facultyCount || 12}</p>
                  <p className="text-secondary dark:text-slate-400 text-sm">{t("identity.vision.title")}</p>
                </div>

                {/* PHD STUDENTS */}
                <div className="text-center">
                  <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-teal-400 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <span className="material-symbols-outlined text-white text-3xl">science</span>
                  </div>
                  <h3 className="text-xl font-headline font-bold text-primary dark:text-slate-100 mb-2">{t("teams.phd_students")}</h3>
                  <p className="text-3xl font-bold text-green-600 dark:text-emerald-400 mb-2">{teams.reduce((acc, t) => acc + (t.members || 0), 0) || 41}</p>
                  <p className="text-secondary dark:text-slate-400 text-sm">{t("identity.mission.title")}</p>
                </div>
              </div>
            </div>
          </section>

          {/* TEAMS GRID */}
          {filteredTeams.length === 0 ? (
            <div className="text-center py-20">
              <span className="material-symbols-outlined text-6xl text-slate-300 mb-4">search_off</span>
              <p className="text-xl text-slate-500">No teams found matching your criteria.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {displayedTeams.map((team) => (
              <section
                key={team.id}
                className="group flex flex-col h-full bg-slate-50 dark:bg-slate-900 p-8 rounded-xl transition-all duration-300 hover:shadow-lg border border-slate-200 dark:border-slate-700 hover:border-sky-400"
              >
                {/* Header: Icon and Member Count */}
                <div className="flex justify-between items-start mb-6">
                  <div className="w-12 h-12 bg-primary-container/10 flex items-center justify-center rounded-lg text-primary">
                    <span className="material-symbols-outlined">{team.icon}</span>
                  </div>
                  <span className="text-xs font-label text-secondary font-bold flex items-center gap-1">
                    <span className="material-symbols-outlined text-sm">group</span>
                    {team.members} {t("common.members")}
                  </span>
                </div>

                {/* Title and Description */}
                <Link to={`/team/${team.id}`} className="group no-underline">
                  <h3 className="text-2xl font-headline font-semibold text-primary dark:text-slate-100 mb-2 group-hover:text-sky-500 transition-colors cursor-pointer">
                    {team.teamName}
                  </h3>
                </Link>
                <p className="text-sm font-label text-secondary dark:text-slate-400 mb-6 leading-relaxed line-clamp-3">
                  {team.description}
                </p>

                {/* Leader Info */}
                <div className="mb-6 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0">
                      <img
                        className="w-full h-full object-cover"
                        alt={team.leader}
                        src={team.image}
                      />
                    </div>
                    <div>
                      <p className="text-xs text-outline dark:text-slate-500 uppercase tracking-wider font-bold">
                        {team.leaderTitle}
                      </p>
                      <p className="text-sm font-semibold text-primary dark:text-slate-100">
                        {team.leader}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-2 mb-8">
                  {team.tags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="bg-surface-container-high dark:bg-slate-700 px-3 py-1 rounded-full text-[10px] font-bold text-on-surface-variant dark:text-sky-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Expandable Details - Pushed to bottom */}
                <div className="mt-auto pt-6 border-t border-slate-200 dark:border-slate-700/50">
                  <details className="group/details">
                    <summary className="list-none cursor-pointer flex items-center justify-between text-primary dark:text-slate-100 font-bold text-sm group-hover:text-blue-600 dark:group-hover:text-sky-400 transition-colors">
                      {t("teams.view_structure")}
                      <span className="material-symbols-outlined transition-transform group-open/details:rotate-180">
                        expand_more
                      </span>
                    </summary>
                    <div className="mt-4 space-y-3">
                      {team.structure.map((item, idx) => (
                        <div
                          key={idx}
                          className="flex justify-between items-center text-sm"
                        >
                          <span className="text-slate-600 dark:text-slate-400">{item.role}</span>
                          <span className="font-bold text-slate-900 dark:text-slate-100">{item.count}</span>
                        </div>
                      ))}
                    </div>
                  </details>
                </div>
              </section>
            ))}
          </div>
        )}

          {/* Load More Button */}
          {displayedTeams.length < filteredTeams.length && (
            <div className="mt-16 flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => Math.min(prev + 6, filteredTeams.length))}
                className="flex items-center gap-2 px-8 py-4 rounded-xl font-bold active:scale-95 transition-all text-white bg-blue-900 dark:bg-sky-500 hover:bg-blue-800 dark:hover:bg-sky-400 shadow-lg"
              >
                {t("teams.load_more")}
                <span className="material-symbols-outlined rtl:rotate-180">add</span>
              </button>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}