import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useTranslation } from "react-i18next";
import { useAuth } from "../contexts/AuthContext";
import api from "../api/axios";
import { toast, ToastContainer } from "react-toastify";
import { useNavigate } from "react-router-dom";

const researcherRoles = ["Professor", "Doctor", "PhD Student"];

export default function ResearcherDashboard() {
  const { t } = useTranslation();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [myPublications, setMyPublications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [teams, setTeams] = useState([]);
  const [allPublications, setAllPublications] = useState([]);
  
  const [newPublication, setNewPublication] = useState({
    Title: "",
    Authors: "",
    Year: new Date().getFullYear(),
    Publisher: "",
    PDF_Link: "",
    teamId: "",
  });

  useEffect(() => {
    if (!authLoading && (!user || !researcherRoles.includes(user.role))) {
      navigate("/");
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [pubRes, teamRes] = await Promise.all([
          api.get("/publications/my"),
          api.get("/teams/my")
        ]);
        setMyPublications(pubRes.data);
        setTeams(teamRes.data);
      } catch (err) {
        setError(err.response?.data?.message || err.message);
        toast.error(err.response?.data?.message || "Failed to load data");
      } finally {
        setLoading(false);
      }
    };
    if (user && researcherRoles.includes(user.role)) fetchData();
  }, [user]);

  const handlePublicationSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const payload = {
        title: newPublication.Title,
        authors: [user.id], // Backend expects array of author IDs
        year: Number(newPublication.Year),
        publisher: newPublication.Publisher,
        pdfLink: newPublication.PDF_Link,
        team: newPublication.teamId, // Map teamTag to team
      };
      
      const { data } = await api.post("/publications", payload);
      setMyPublications([data, ...myPublications]);
      
      toast.success("Publication submitted successfully!");
      
      // Reset form
      setNewPublication({
        Title: "",
        Authors: "",
        Year: new Date().getFullYear(),
        Publisher: "",
        PDF_Link: "",
        teamId: "",
      });
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to submit publication");
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusColor = (status) => {
    const s = status?.toLowerCase();
    switch (s) {
      case "approved": return "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-400";
      case "rejected": return "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-400";
      case "pending": return "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-400";
      default: return "bg-slate-100 text-slate-800 dark:bg-slate-900/40 dark:text-slate-400";
    }
  };

  if (authLoading || (!user || !researcherRoles.includes(user.role))) {
    return null;
  }

  return (
    <>
      <Navbar />
      <ToastContainer />
      <main className="pt-24 pb-20 px-8 min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-12">
            <h1 className="text-4xl font-sans font-bold text-blue-950 dark:text-slate-100 mb-4">
              {t("leader_dashboard.title") || "Researcher Dashboard"}
            </h1>
            <p className="text-slate-600 dark:text-slate-400 font-sans text-lg max-w-2xl">
              {t("leader_dashboard.subtitle") || "Manage your research submissions and track their status."}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Status Tracking */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-100 dark:border-slate-800 shadow-xl">
              <h2 className="text-2xl font-sans font-bold text-slate-900 dark:text-slate-100 mb-6">
                {t("leader_dashboard.my_demands") || "My Submissions"}
              </h2>
              
              {loading ? (
                <div className="animate-pulse space-y-4">
                  {[1,2,3].map(i => <div key={i} className="h-20 bg-slate-100 dark:bg-slate-800 rounded-xl" />)}
                </div>
              ) : myPublications.length === 0 ? (
                <p className="text-slate-500 py-10 text-center italic">No submissions found.</p>
              ) : (
                <div className="space-y-4">
                  {myPublications.map((pub) => (
                    <div key={pub._id} className="p-5 border border-slate-100 dark:border-slate-800 rounded-2xl bg-slate-50/50 dark:bg-slate-800/30">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-bold text-blue-950 dark:text-slate-100 pr-4">{pub.title || pub.Title}</h3>
                        <span className={`text-[10px] uppercase tracking-widest font-bold px-3 py-1 rounded-full ${getStatusColor(pub.status || pub.Status)}`}>
                          {pub.status || pub.Status || "Pending"}
                        </span>
                      </div>
                      <div className="flex gap-4 text-xs text-slate-500">
                        <span>{pub.year || pub.Year}</span>
                        <span>{pub.publisher || pub.Publisher}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Submission Form */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-100 dark:border-slate-800 shadow-xl">
              <h2 className="text-2xl font-sans font-bold text-slate-900 dark:text-slate-100 mb-6">
                {t("leader_dashboard.submit_demand") || "Submit a Publication"}
              </h2>

              <form onSubmit={handlePublicationSubmit} className="space-y-5">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wide">{t("dashboard.forms.pub_name") || "Publication Title"} *</label>
                  <input
                    type="text"
                    value={newPublication.Title}
                    onChange={(e) => setNewPublication({ ...newPublication, Title: e.target.value })}
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 transition-all placeholder:text-slate-400"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wide">{t("dashboard.forms.authors") || "Authors"} *</label>
                    <input
                      type="text"
                      value={newPublication.Authors}
                      onChange={(e) => setNewPublication({ ...newPublication, Authors: e.target.value })}
                      className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 transition-all placeholder:text-slate-400"
                      placeholder="Separated by comma"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wide">{t("dashboard.forms.year") || "Year"} *</label>
                    <input
                      type="number"
                      value={newPublication.Year}
                      onChange={(e) => setNewPublication({ ...newPublication, Year: e.target.value })}
                      className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 transition-all"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wide">Publisher / Journal *</label>
                    <input
                      type="text"
                      value={newPublication.Publisher}
                      onChange={(e) => setNewPublication({ ...newPublication, Publisher: e.target.value })}
                      className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 transition-all placeholder:text-slate-400"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wide">{t("dashboard.forms.select_team") || "Select Team"} *</label>
                    <select
                      value={newPublication.teamId}
                      onChange={(e) => setNewPublication({ ...newPublication, teamId: e.target.value })}
                      className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 transition-all"
                      required
                    >
                      <option value="">Select Lab Team</option>
                      {teams.map(t => <option key={t._id} value={t._id}>{t.TeamName || t.teamName}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wide">{t("dashboard.forms.pdf_link") || "PDF Link"} *</label>
                  <input
                    type="url"
                    value={newPublication.PDF_Link}
                    onChange={(e) => setNewPublication({ ...newPublication, PDF_Link: e.target.value })}
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 transition-all placeholder:text-slate-400"
                    placeholder="https://..."
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-blue-900 dark:bg-sky-600 text-white py-4 rounded-xl font-bold hover:shadow-xl transition-all active:scale-[0.98] disabled:opacity-50"
                >
                  {submitting ? "Submitting..." : t("leader_dashboard.submit_demand") || "Submit Demand"}
                </button>
              </form>
            </div>
          </div>

          {/* Teams */}
          <div className="mt-12">
            <h2 className="text-2xl font-sans font-bold text-slate-900 dark:text-slate-100 mb-6">My Teams</h2>
            {teams.length === 0 ? (
              <p className="text-slate-500 dark:text-slate-400">You are not assigned to any teams yet.</p>
            ) : (
              <div className="grid gap-6 md:grid-cols-2">
                {teams.map(team => (
                  <div key={team._id} className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-100 dark:border-slate-800 shadow-xl">
                    <h3 className="text-xl font-bold text-blue-950 dark:text-slate-100 mb-2">{team.teamName || team.TeamName}</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">{team.researchFocus}</p>
                    <p className="text-slate-600 dark:text-slate-300 mb-4">{team.description}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Publications */}
          <div className="mt-12">
            <h2 className="text-2xl font-sans font-bold text-slate-900 dark:text-slate-100 mb-6">My Publications</h2>
            {myPublications.length === 0 ? (
              <p className="text-slate-500 dark:text-slate-400">No publications found.</p>
            ) : (
              <div className="space-y-4">
                {myPublications.map(pub => (
                  <div key={pub._id} className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-100 dark:border-slate-800 shadow-xl">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-3">
                      <div>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">{pub.title || pub.Title}</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{pub.year || pub.Year} • {pub.publisher || pub.Publisher}</p>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(pub.status || pub.Status)}`}>
                        {pub.status || pub.Status || "Pending"}
                      </span>
                    </div>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Team: {pub.team?.teamName || pub.team?.TeamName || "N/A"}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
