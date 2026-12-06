import { useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useState, useEffect } from "react";
import api from "../api/axios";

export default function TeamDetail() {
  const { id } = useParams();
  const [team, setTeam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTeam = async () => {
      try {
        setLoading(true);
        const { data } = await api.get(`/teams/${id}`);
        
        // Map backend data to frontend format
        const mappedTeam = {
          id: data._id,
          teamName: data.teamName || data.TeamName,
          researchFocus: data.researchFocus || data.ResearchFocus,
          description: data.description || data.Description || data.FullStory || `${data.teamName || data.TeamName} is driving innovation in ${data.researchFocus || data.ResearchFocus}.`,
          fullDescription: data.fullStory || data.FullStory || data.fullDescription || `The ${data.teamName || data.TeamName} focuses on ${data.researchFocus || data.ResearchFocus}, aiming to solve complex research challenges through collaboration and scientific rigor.`,
          leader: data.leader?.fullName || data.LeaderName || "No Leader Assigned",
          leaderTitle: data.leader?.role || data.LeaderTitle || "Principal Investigator",
          image: data.leader?.profilePicture || data.LeaderImage || "https://images.unsplash.com/photo-1519389403723-8fb761d15291?auto=format&fit=crop&q=80&w=2070",
          icon: data.icon || "biotech",
          members: (data.members?.length || 0) + (data.leader ? 1 : 0),
          structure: data.structure || [
            { role: "Faculty", count: data.leader ? 1 : 0 },
            { role: "Researchers", count: data.members?.length || 0 }
          ],
          membersList: (data.members || []).map(m => ({
            name: m.fullName || m.name || m,
            role: m.role || "Researcher",
            email: m.email || "No Email Provided"
          })),
          activeProjects: data.activeProjects?.length > 0
            ? data.activeProjects.map(project => ({
                name: project.name,
                description: project.description || `Current active project for the ${data.teamName || data.TeamName}.`
              }))
            : data.activeProject
              ? [{
                  name: data.activeProject,
                  description: `Current active project for the ${data.teamName || data.TeamName}.`
                }]
              : [],
          tags: (data.researchFocus || data.ResearchFocus || "").split(",").map(t => t.trim()).filter(t => t !== "")
        };
        
        setTeam(mappedTeam);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchTeam();
  }, [id]);

  if (loading) {
    return (
      <>
        <Navbar />
        <main className="pt-32 pb-20 text-center dark:bg-slate-950 min-h-screen">
          <div className="animate-spin w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-lg text-secondary dark:text-slate-400">Loading lab profile...</p>
        </main>
        <Footer />
      </>
    );
  }

  if (error || !team) {
    return (
      <>
        <Navbar />
        <main className="pt-24 pb-20 text-center dark:bg-slate-950">
          <p className="text-lg text-secondary dark:text-slate-400">Team not found: {error}</p>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="pt-20 pb-20 bg-slate-50 dark:bg-slate-950 min-h-screen transition-colors duration-300">
        {/* Hero Section */}
        <header className="max-w-6xl mx-auto px-8 mb-16">
          <div className="flex flex-col md:flex-row gap-12 items-end">
            <div className="flex-1">
              <span className="inline-block bg-blue-100 dark:bg-slate-800 px-4 py-2 rounded-full text-xs font-bold text-blue-900 dark:text-sky-400 mb-6 uppercase tracking-wider">
                Research Team
              </span>
              <h1 className="text-5xl md:text-6xl font-headline text-blue-900 dark:text-slate-100 mb-6 leading-tight">
                {team.teamName}
              </h1>
              <p className="text-xl text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed mb-8">
                {team.description}
              </p>
              <div className="flex items-center gap-4">
                <img
                  src={team.image}
                  alt={team.leader}
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-500 uppercase tracking-wider font-bold">
                    {team.leaderTitle}
                  </p>
                  <p className="text-sm font-semibold text-blue-900 dark:text-sky-400">
                    {team.leader}
                  </p>
                </div>
              </div>
            </div>
            <div className="w-full md:w-1/3 aspect-square rounded-xl overflow-hidden">
              <img
                src={team.image}
                alt={team.teamName}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </header>

        {/* Content Section */}
        <section className="max-w-6xl mx-auto px-8 mb-20">
          <div className="grid md:grid-cols-3 gap-12">
            <div className="md:col-span-2">
              <h2 className="text-3xl font-headline text-blue-900 dark:text-slate-100 mb-6">
                Mission & Research Focus
              </h2>
              <p className="text-lg text-slate-600 dark:text-slate-400 leading-relaxed mb-8">
                {team.fullDescription}
              </p>
              <div className="space-y-4">
                <h3 className="text-xl font-headline text-blue-900 dark:text-slate-100">Research Areas</h3>
                <div className="flex flex-wrap gap-3">
                  {team.tags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="bg-slate-100 dark:bg-slate-800 px-4 py-2 rounded-lg text-sm font-semibold text-blue-900 dark:text-sky-400"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-900 p-8 rounded-xl h-fit border border-slate-100 dark:border-slate-800 transition-colors duration-300">
              <h3 className="text-xl font-headline text-blue-900 dark:text-slate-100 mb-6">Team Overview</h3>
              <div className="space-y-6">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-500 uppercase tracking-wider font-bold mb-2">
                    Total Members
                  </p>
                  <p className="text-3xl font-headline text-blue-900 dark:text-sky-400">{team.members}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-500 uppercase tracking-wider font-bold mb-4">
                    Team Structure
                  </p>
                  <div className="space-y-3">
                    {team.structure.map((item, idx) => (
                      <div key={idx} className="flex justify-between">
                        <span className="text-sm text-slate-600 dark:text-slate-400">{item.role}</span>
                        <span className="text-sm font-bold text-blue-900 dark:text-sky-400">
                          {item.count}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Active Projects Section */}
        <section className="max-w-6xl mx-auto px-8 mb-20">
          <h2 className="text-3xl font-headline text-blue-900 dark:text-slate-100 mb-8">Active Projects</h2>
          {team.activeProjects.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-8">
              {team.activeProjects.map((project, idx) => (
                <div key={idx} className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-xl shadow-sm transition-colors duration-300">
                  <h3 className="text-xl font-headline text-blue-900 dark:text-sky-400 mb-4">{project.name}</h3>
                  <p className="text-slate-600 dark:text-slate-400 leading-relaxed transition-colors">{project.description}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-xl text-slate-500 dark:text-slate-400">
              No active projects are currently listed for this team.
            </div>
          )}
        </section>

        {/* Team Members Section */}
        <section className="max-w-6xl mx-auto px-8 mb-20">
          <h2 className="text-3xl font-headline text-blue-900 dark:text-slate-100 mb-8">Team Members</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {team.membersList?.map((member, idx) => (
              <div key={idx} className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow transition-colors duration-300">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 bg-blue-100 dark:bg-slate-800 rounded-full flex items-center justify-center transition-colors">
                    <span className="text-blue-900 dark:text-sky-400 font-bold text-lg">
                      {member.name.split(' ').map(n => n[0]).join('')}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-blue-900 dark:text-slate-100 leading-tight mb-1">{member.name}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">{member.role}</p>
                  </div>
                </div>
                <a
                  href={`mailto:${member.email}`}
                  className="text-sm text-blue-600 dark:text-sky-400 hover:text-blue-800 dark:hover:text-sky-300 transition-colors flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-sm">mail</span>
                  {member.email}
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="bg-blue-900 dark:bg-sky-600 text-white py-16 mb-12 shadow-inner">
          <div className="max-w-6xl mx-auto px-8 text-center">
            <h2 className="text-3xl font-headline mb-6">Interested in Joining?</h2>
            <p className="text-lg mb-8 opacity-90 text-blue-50 dark:text-sky-50">
              Explore opportunities to contribute to cutting-edge research.
            </p>
            <button className="bg-slate-50 dark:bg-white text-blue-900 dark:text-sky-600 px-8 py-3 rounded-lg font-bold hover:bg-slate-100 transition-all shadow-lg active:scale-95">
              View Opportunities
            </button>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
