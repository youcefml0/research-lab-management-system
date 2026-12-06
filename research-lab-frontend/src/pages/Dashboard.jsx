import { useState, useEffect, useMemo, useDeferredValue } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useTranslation } from "react-i18next";
import api from "../api/axios";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import MemberSelector from "../components/MemberSelector";

export default function Dashboard() {
  const { t } = useTranslation();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("overview");

  // Selection states for Team Creation
  const [selectedLeader, setSelectedLeader] = useState(null);
  const [selectedMembers, setSelectedMembers] = useState([]);

  // Team Editing State
  const [editingTeamId, setEditingTeamId] = useState(null);
  const [editedTeam, setEditedTeam] = useState(null);
  const [editSelectedLeader, setEditSelectedLeader] = useState(null);
  const [editSelectedMembers, setEditSelectedMembers] = useState([]);

  // Data states for Management
  const [allTeams, setAllTeams] = useState([]);
  const [allPublications, setAllPublications] = useState([]);
  const [allNews, setAllNews] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [editingUserId, setEditingUserId] = useState(null);
  const [editedUser, setEditedUser] = useState(null);
  const [userSearch, setUserSearch] = useState("");
  const [loadingData, setLoadingData] = useState(false);

  // New Team Form State
  const [newTeam, setNewTeam] = useState({
    teamName: "",
    researchFocus: "",
    description: "",
    themes: [],
    activeProjects: []
  });

  const [activeProjectDraft, setActiveProjectDraft] = useState({ name: "", description: "" });
  const [editActiveProjectDraft, setEditActiveProjectDraft] = useState({ name: "", description: "" });

  const themeOptions = [
    "Artificial Intelligence",
    "Machine Learning",
    "Quantum Computing",
    "Biotechnology",
    "Robotics",
    "Cybersecurity",
    "Nanotechnology",
    "Bioinformatics",
    "Medical Devices",
    "Data Science",
    "Genomics",
    "Sustainable Energy",
    "Climate Science",
    "Materials Science",
    "Neuroscience",
    "Space Systems",
    "Human-Computer Interaction",
    "Precision Medicine",
    "Environmental Science",
    "Smart Cities"
  ];

  const [pendingDemands, setPendingDemands] = useState([]);
  const [loadingDemands, setLoadingDemands] = useState(false);
  const [stats, setStats] = useState({
    teams: 0,
    researchers: 0,
    publications: 0,
    news: 0
  });

  // New Publication Form State
  const [newPublication, setNewPublication] = useState({
    title: "",
    year: new Date().getFullYear(),
    publisher: "",
    pdfLink: "",
    teamId: "",
    tags: []
  });

  // New News Form State
  const [newNews, setNewNews] = useState({
    headline: "",
    date: new Date().toISOString().split('T')[0],
    category: "",
    fullStory: "",
    image: ""
  });

  useEffect(() => {
    if (!authLoading && (!user || user.role !== "Admin")) {
      navigate("/");
    }
  }, [user, authLoading, navigate]);

  const fetchAllData = async () => {
    try {
      setLoadingData(true);
      const [teamsRes, pubsRes, newsRes, researchersRes] = await Promise.all([
        api.get("/teams"),
        api.get("/publications"),
        api.get("/news"),
        api.get("/researchers")
      ]);
      setAllTeams(teamsRes.data);
      setAllPublications(pubsRes.data);
      setAllNews(newsRes.data);
      setAllUsers(researchersRes.data);
      setStats({
        teams: teamsRes.data.length,
        researchers: researchersRes.data.length,
        publications: pubsRes.data.length,
        news: newsRes.data.length
      });
    } catch (err) {
      console.error("Failed to fetch dashboard data", err);
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (user && user.role === "Admin") fetchAllData();
  }, [user]);

  const handleTeamSubmit = async (e) => {
    e.preventDefault();
    if (!selectedLeader) {
      toast.error("Please select a team leader");
      return;
    }
    try {
      const payload = {
        ...newTeam,
        leader: selectedLeader._id,
        members: selectedMembers.map(m => m._id)
      };
      await api.post("/teams", payload);
      toast.success("Team created successfully! 🎉");
      setNewTeam({ teamName: "", researchFocus: "", description: "", themes: [], activeProjects: [] });
      setActiveProjectDraft({ name: "", description: "" });
      setSelectedLeader(null);
      setSelectedMembers([]);
      fetchAllData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create team");
    }
  };

  const handlePublicationSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...newPublication,
        authors: [user?.id],
        status: "Approved",
        team: newPublication.teamId,
        tags: newPublication.tags
      };
      await api.post("/publications", payload);
      toast.success("Publication added successfully!");
      setNewPublication({ title: "", year: new Date().getFullYear(), publisher: "", pdfLink: "", teamId: "", tags: [] });
      fetchAllData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add publication");
    }
  };

  const handleNewsSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/news", newNews);
      toast.success("News added successfully!");
      setNewNews({ headline: "", date: new Date().toISOString().split('T')[0], category: "", fullStory: "", image: "" });
      fetchAllData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add news");
    }
  };

  const deleteItem = async (type, id) => {
    if (!window.confirm(`Are you sure you want to delete this ${type}?`)) return;
    try {
      await api.delete(`/${type}/${id}`);
      toast.success(`${type.charAt(0).toUpperCase() + type.slice(1)} deleted!`);
      fetchAllData();
    } catch (err) {
      toast.error(`Failed to delete ${type}`);
    }
  };

  const handleEditTeamClick = (team) => {
    setEditingTeamId(team._id);
    setEditedTeam({ ...team });
    setEditSelectedLeader(team.leader);
    setEditSelectedMembers(team.members || []);
    setEditActiveProjectDraft({ name: "", description: "" });
  };

  const handleTeamEditSubmit = async (e) => {
    e.preventDefault();
    if (!editSelectedLeader) {
      toast.error("Please select a team leader");
      return;
    }
    try {
      const payload = {
        ...editedTeam,
        leader: editSelectedLeader._id,
        members: editSelectedMembers.map(m => m._id),
        activeProjects: editedTeam.activeProjects || []
      };
      await api.put(`/teams/${editingTeamId}`, payload);
      toast.success("Team updated successfully! 🎉");
      setEditingTeamId(null);
      setEditedTeam(null);
      fetchAllData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update team");
    }
  };

  const handleEditUserClick = (user) => {
    setEditingUserId(user._id);
    setEditedUser({ ...user });
  };

  const handleUserEditSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        fullName: editedUser.fullName,
        email: editedUser.email,
        role: editedUser.role,
        affiliation: editedUser.affiliation,
        title: editedUser.title,
        specialization: editedUser.specialization,
        bio: editedUser.bio
      };
      await api.put(`/researchers/${editingUserId}`, payload);
      toast.success("User updated successfully!");
      setEditingUserId(null);
      setEditedUser(null);
      fetchAllData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update user");
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      await api.delete(`/researchers/${id}`);
      toast.success("User deleted successfully!");
      fetchAllData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete user");
    }
  };

  const fetchPendingDemands = async () => {
    try {
      setLoadingDemands(true);
      const { data } = await api.get("/publications/pending");
      setPendingDemands(data);
    } catch (err) {
      console.error("Failed to fetch pending demands", err);
    } finally {
      setLoadingDemands(false);
    }
  };

  const handleNewsImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setNewNews({ ...newNews, image: event.target?.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleReview = async (id, status) => {
    try {
      await api.patch(`/publications/${id}/review`, { status: status });
      toast.success(`Publication ${status} successfully!`);
      fetchPendingDemands();
      fetchAllData();
    } catch (err) {
      toast.error("Failed to review publication");
    }
  };

  const deferredUserSearch = useDeferredValue(userSearch);
  const filteredUsers = useMemo(() => {
    const searchValue = deferredUserSearch.trim().toLowerCase();
    if (!searchValue) return allUsers;
    return allUsers.filter(userItem =>
      userItem.fullName?.toLowerCase().includes(searchValue) ||
      userItem.email?.toLowerCase().includes(searchValue)
    );
  }, [deferredUserSearch, allUsers]);

  if (authLoading || (!user || user.role !== "Admin")) {
    return null;
  }

  return (
    <>
      <Navbar />
      <ToastContainer position="bottom-right" />
      <main className="pt-24 pb-20 px-8 min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
        <div className="max-w-screen-2xl mx-auto">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-12">
            <div>
              <h1 className="text-4xl md:text-5xl font-sans font-bold text-blue-950 dark:text-slate-100 mb-4">
                Research Lab Management
              </h1>
              <p className="text-slate-600 dark:text-slate-400 font-sans text-lg max-w-2xl">
                Control center for teams, researchers, and scientific publications.
              </p>
            </div>
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {[
              { label: "Research Teams", value: stats.teams, icon: "groups_2", color: "blue" },
              { label: "Active Researchers", value: stats.researchers, icon: "person", color: "purple" },
              { label: "Publications", value: stats.publications, icon: "article", color: "green" },
              { label: "News Updates", value: stats.news, icon: "trending_up", color: "cyan" }
            ].map((stat, i) => (
              <div key={i} className={`bg-white dark:bg-slate-900 rounded-xl shadow-md p-6 border-l-4 border-${stat.color}-500 transition-colors`}>
                <div className="flex items-center justify-between mb-4">
                  <span className={`material-symbols-outlined text-${stat.color}-500 text-3xl`}>{stat.icon}</span>
                  <span className={`text-xs font-bold text-${stat.color}-500 bg-${stat.color}-50 dark:bg-${stat.color}-900/30 px-2 py-1 rounded`}>Live Data</span>
                </div>
                <p className="text-slate-600 dark:text-slate-400 text-sm font-sans mb-2">{stat.label}</p>
                <p className="text-3xl font-bold text-slate-900 dark:text-slate-100">{stat.value}</p>
              </div>
            ))}
          </div>

          {/* Tab Navigation */}
          <div className="flex flex-wrap justify-center gap-2 mb-8 bg-slate-100 dark:bg-slate-900 p-2 rounded-2xl border border-slate-200 dark:border-slate-800">
            {[
              { id: "overview", label: "Overview", icon: "dashboard" },
              { id: "manage_teams", label: "Manage Teams", icon: "settings_suggest" },
              { id: "manage_users", label: "Manage Users", icon: "manage_accounts" },
              { id: "manage_pubs", label: "Manage Publications", icon: "library_books" },
              { id: "manage_news", label: "Manage News", icon: "newspaper" },
              { id: "teams", label: "+ Add Team", icon: "group_add" },
              { id: "publications", label: "+ Add Pub", icon: "post_add" },
              { id: "news", label: "+ Add News", icon: "add_circle" },
              { id: "demands", label: "Approvals", icon: "rule", action: fetchPendingDemands }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  if (tab.action) tab.action();
                }}
                className={`flex items-center gap-2 px-5 py-3 rounded-xl font-bold transition-all ${activeTab === tab.id
                  ? "bg-blue-900 dark:bg-sky-600 text-white shadow-lg scale-105"
                  : "text-slate-600 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800"
                  }`}
              >
                <span className="material-symbols-outlined text-xl">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>

          {/* Management Views */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl p-8 border border-slate-200 dark:border-slate-800">
            {activeTab === "manage_teams" && (
              <>
                <div className="space-y-6">
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Team Directory</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {allTeams.map(team => (
                      <div key={team._id} className="p-5 border border-slate-100 dark:border-slate-800 rounded-xl flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
                        <div>
                          <h3 className="font-bold text-lg text-blue-900 dark:text-sky-400">{team.teamName}</h3>
                          <p className="text-sm text-slate-500">Leader: {team.leader?.fullName}</p>
                          <p className="text-xs text-slate-400">{team.members?.length} members</p>
                        </div>
                        <div className="flex gap-2">
                          <button onClick={() => handleEditTeamClick(team)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"><span className="material-symbols-outlined">edit</span></button>
                          <button onClick={() => deleteItem('teams', team._id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg"><span className="material-symbols-outlined">delete</span></button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Edit Team Modal */}
                {editingTeamId && editedTeam && (
                  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                      <div className="sticky top-0 bg-white dark:bg-slate-900 p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
                        <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Edit Team</h3>
                        <button onClick={() => { setEditingTeamId(null); setEditedTeam(null); }} className="text-slate-500 hover:text-slate-700">
                          <span className="material-symbols-outlined">close</span>
                        </button>
                      </div>

                      <form onSubmit={handleTeamEditSubmit} className="p-6 space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <label className="block text-sm font-bold text-slate-900 dark:text-slate-100 mb-2 uppercase tracking-wider">Team Name</label>
                            <input
                              type="text"
                              value={editedTeam.teamName || ""}
                              onChange={(e) => setEditedTeam({ ...editedTeam, teamName: e.target.value })}
                              className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-bold text-slate-900 dark:text-slate-100 mb-2 uppercase tracking-wider">Research Focus</label>
                            <input
                              type="text"
                              value={editedTeam.researchFocus || ""}
                              onChange={(e) => setEditedTeam({ ...editedTeam, researchFocus: e.target.value })}
                              className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 outline-none"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-bold text-slate-900 dark:text-slate-100 mb-2 uppercase tracking-wider">Description</label>
                          <textarea
                            value={editedTeam.description || ""}
                            onChange={(e) => setEditedTeam({ ...editedTeam, description: e.target.value })}
                            className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 outline-none h-24"
                          />
                        </div>

                        <div className="space-y-4">
                          <label className="block text-sm font-bold text-slate-900 dark:text-slate-100 mb-2 uppercase tracking-wider">Active Projects</label>
                          <div className="space-y-3">
                            {(editedTeam.activeProjects || []).map((project, idx) => (
                              <div key={`${project.name}-${idx}`} className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
                                <div className="grid gap-4">
                                  <input
                                    type="text"
                                    value={project.name}
                                    onChange={(e) => {
                                      const updated = [...(editedTeam.activeProjects || [])];
                                      updated[idx] = { ...updated[idx], name: e.target.value };
                                      setEditedTeam({ ...editedTeam, activeProjects: updated });
                                    }}
                                    className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 outline-none"
                                  />
                                  <textarea
                                    value={project.description || ""}
                                    onChange={(e) => {
                                      const updated = [...(editedTeam.activeProjects || [])];
                                      updated[idx] = { ...updated[idx], description: e.target.value };
                                      setEditedTeam({ ...editedTeam, activeProjects: updated });
                                    }}
                                    className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 outline-none h-24"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const updated = (editedTeam.activeProjects || []).filter((_, index) => index !== idx);
                                      setEditedTeam({ ...editedTeam, activeProjects: updated });
                                    }}
                                    className="text-red-600 hover:text-red-800 text-sm font-semibold self-end"
                                  >
                                    Remove project
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                          <div className="grid gap-4 pt-4">
                            <input
                              type="text"
                              placeholder="Project name"
                              value={editActiveProjectDraft.name}
                              onChange={(e) => setEditActiveProjectDraft({ ...editActiveProjectDraft, name: e.target.value })}
                              className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 outline-none"
                            />
                            <textarea
                              placeholder="Mini description"
                              value={editActiveProjectDraft.description}
                              onChange={(e) => setEditActiveProjectDraft({ ...editActiveProjectDraft, description: e.target.value })}
                              className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 outline-none h-24"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                if (!editActiveProjectDraft.name.trim()) {
                                  toast.error("Project name is required");
                                  return;
                                }
                                setEditedTeam({
                                  ...editedTeam,
                                  activeProjects: [
                                    ...(editedTeam.activeProjects || []),
                                    {
                                      name: editActiveProjectDraft.name.trim(),
                                      description: editActiveProjectDraft.description.trim()
                                    }
                                  ]
                                });
                                setEditActiveProjectDraft({ name: "", description: "" });
                              }}
                              className="w-full inline-flex items-center justify-center gap-2 bg-blue-900 dark:bg-sky-600 text-white py-3 rounded-xl font-bold hover:bg-blue-800 dark:hover:bg-sky-500 transition-all"
                            >
                              Add Project
                            </button>
                          </div>
                        </div>

                        <MemberSelector 
                          label="Team Leader (Select one)" 
                          multiple={false} 
                          selectedMembers={editSelectedLeader} 
                          setSelectedMembers={setEditSelectedLeader} 
                        />

                        <MemberSelector 
                          label="Team Members (Search and add multiple)" 
                          multiple={true} 
                          selectedMembers={editSelectedMembers} 
                          setSelectedMembers={setEditSelectedMembers} 
                        />

                        <div className="flex gap-3 pt-6 border-t border-slate-200 dark:border-slate-800">
                          <button type="submit" className="flex-1 bg-blue-900 dark:bg-sky-600 text-white py-3 rounded-xl font-bold hover:bg-blue-800 dark:hover:bg-sky-500 transition-all">
                            ✓ Save Changes
                          </button>
                          <button type="button" onClick={() => { setEditingTeamId(null); setEditedTeam(null); }} className="flex-1 bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-100 py-3 rounded-xl font-bold hover:bg-slate-300 dark:hover:bg-slate-700 transition-all">
                            Cancel
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}
              </>
            )}

            {activeTab === "manage_users" && (
              <div className="space-y-6">
                <div className="space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Manage Users</h2>
                    <p className="text-slate-600 dark:text-slate-400">Edit roles, affiliation, and user details for active researchers.</p>
                    <p className="text-sm text-slate-500 dark:text-slate-300 mt-1">Showing {filteredUsers.length} of {allUsers.length} researchers</p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                    <label className="sr-only" htmlFor="userSearch">Search users</label>
                    <div className="relative w-full sm:w-80">
                      <input
                        id="userSearch"
                        type="text"
                        value={userSearch}
                        onChange={(e) => setUserSearch(e.target.value)}
                        placeholder="Search by full name or email..."
                        className="w-full rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-3 pr-10 text-sm text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-sky-400 outline-none"
                      />
                      <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">search</span>
                    </div>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                        <th className="px-4 py-3 text-sm font-semibold">Name</th>
                        <th className="px-4 py-3 text-sm font-semibold">Email</th>
                        <th className="px-4 py-3 text-sm font-semibold">Role</th>
                        <th className="px-4 py-3 text-sm font-semibold">Affiliation</th>
                        <th className="px-4 py-3 text-sm font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.map(userItem => (
                        <tr key={userItem._id} className="border-t border-slate-200 dark:border-slate-800">
                          <td className="px-4 py-4 text-sm text-slate-900 dark:text-slate-100">{userItem.fullName}</td>
                          <td className="px-4 py-4 text-sm text-slate-500 dark:text-slate-300">{userItem.email}</td>
                          <td className="px-4 py-4 text-sm text-slate-500 dark:text-slate-300">{userItem.role}</td>
                          <td className="px-4 py-4 text-sm text-slate-500 dark:text-slate-300">{userItem.affiliation || '—'}</td>
                          <td className="px-4 py-4 flex flex-wrap gap-2">
                            <button onClick={() => handleEditUserClick(userItem)} className="px-3 py-2 rounded-xl bg-blue-900 text-white text-sm hover:bg-blue-800">Edit</button>
                            <button onClick={() => handleDeleteUser(userItem._id)} className="px-3 py-2 rounded-xl bg-red-600 text-white text-sm hover:bg-red-500">Delete</button>
                          </td>
                        </tr>
                      ))}
                      {filteredUsers.length === 0 && (
                        <tr>
                          <td colSpan="5" className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">No users match your search.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

                {editingUserId && editedUser && (
                  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                      <div className="sticky top-0 bg-white dark:bg-slate-900 p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
                        <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Edit User</h3>
                        <button onClick={() => { setEditingUserId(null); setEditedUser(null); }} className="text-slate-500 hover:text-slate-700">
                          <span className="material-symbols-outlined">close</span>
                        </button>
                      </div>

                      <form onSubmit={handleUserEditSubmit} className="p-6 space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <label className="block text-sm font-bold text-slate-900 dark:text-slate-100 mb-2 uppercase tracking-wider">Full Name</label>
                            <input
                              type="text"
                              value={editedUser.fullName || ""}
                              onChange={(e) => setEditedUser({ ...editedUser, fullName: e.target.value })}
                              className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 outline-none"
                              required
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-bold text-slate-900 dark:text-slate-100 mb-2 uppercase tracking-wider">Email</label>
                            <input
                              type="email"
                              value={editedUser.email || ""}
                              onChange={(e) => setEditedUser({ ...editedUser, email: e.target.value })}
                              className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 outline-none"
                              required
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <label className="block text-sm font-bold text-slate-900 dark:text-slate-100 mb-2 uppercase tracking-wider">Role</label>
                            <select
                              value={editedUser.role || ""}
                              onChange={(e) => setEditedUser({ ...editedUser, role: e.target.value })}
                              className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 outline-none"
                              required
                            >
                              <option value="">Select Role</option>
                              <option value="Professor">Professor</option>
                              <option value="Doctor">Doctor</option>
                              <option value="PhD Student">PhD Student</option>
                              <option value="Admin">Admin</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-sm font-bold text-slate-900 dark:text-slate-100 mb-2 uppercase tracking-wider">Affiliation</label>
                            <input
                              type="text"
                              value={editedUser.affiliation || ""}
                              onChange={(e) => setEditedUser({ ...editedUser, affiliation: e.target.value })}
                              className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 outline-none"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <label className="block text-sm font-bold text-slate-900 dark:text-slate-100 mb-2 uppercase tracking-wider">Title</label>
                            <input
                              type="text"
                              value={editedUser.title || ""}
                              onChange={(e) => setEditedUser({ ...editedUser, title: e.target.value })}
                              className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-bold text-slate-900 dark:text-slate-100 mb-2 uppercase tracking-wider">Specialization</label>
                            <input
                              type="text"
                              value={editedUser.specialization || ""}
                              onChange={(e) => setEditedUser({ ...editedUser, specialization: e.target.value })}
                              className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 outline-none"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-bold text-slate-900 dark:text-slate-100 mb-2 uppercase tracking-wider">Bio</label>
                          <textarea
                            value={editedUser.bio || ""}
                            onChange={(e) => setEditedUser({ ...editedUser, bio: e.target.value })}
                            className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 outline-none h-24"
                          />
                        </div>

                        <div className="flex gap-3 pt-6 border-t border-slate-200 dark:border-slate-800">
                          <button type="submit" className="flex-1 bg-blue-900 dark:bg-sky-600 text-white py-3 rounded-xl font-bold hover:bg-blue-800 dark:hover:bg-sky-500 transition-all">
                            ✓ Save Changes
                          </button>
                          <button type="button" onClick={() => { setEditingUserId(null); setEditedUser(null); }} className="flex-1 bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-100 py-3 rounded-xl font-bold hover:bg-slate-300 dark:hover:bg-slate-700 transition-all">
                            Cancel
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === "manage_pubs" && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Publication Archive</h2>
                <div className="space-y-3">
                  {allPublications.map(pub => (
                    <div key={pub._id} className="p-4 border border-slate-100 dark:border-slate-800 rounded-xl flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
                      <div className="flex-grow">
                        <h3 className="font-bold text-slate-900 dark:text-slate-100">{pub.title}</h3>
                        <p className="text-xs text-slate-500">{pub.publisher} • {pub.year} • Status: <span className="font-bold text-emerald-600">{pub.status}</span></p>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <button onClick={() => deleteItem('publications', pub._id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg"><span className="material-symbols-outlined">delete</span></button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "manage_news" && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">News Articles</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {allNews.map(item => (
                    <div key={item._id} className="p-4 border border-slate-100 dark:border-slate-800 rounded-xl flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
                      <div>
                        <h3 className="font-bold text-slate-900 dark:text-slate-100">{item.headline}</h3>
                        <p className="text-xs text-slate-500">{new Date(item.date).toLocaleDateString()} • {item.category}</p>
                      </div>
                      <button onClick={() => deleteItem('news', item._id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg"><span className="material-symbols-outlined">delete</span></button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Create Team Tab */}
            {activeTab === "teams" && (
              <div className="max-w-3xl mx-auto">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-8">Establish New Research Team</h2>
                <form onSubmit={handleTeamSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-bold text-slate-900 dark:text-slate-100 mb-2 uppercase tracking-wider">Team Name *</label>
                      <input
                        type="text"
                        value={newTeam.teamName}
                        onChange={(e) => setNewTeam({ ...newTeam, teamName: e.target.value })}
                        className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 outline-none"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-900 dark:text-slate-100 mb-2 uppercase tracking-wider">Research Focus *</label>
                      <input
                        type="text"
                        value={newTeam.researchFocus}
                        onChange={(e) => setNewTeam({ ...newTeam, researchFocus: e.target.value })}
                        className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 outline-none"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-900 dark:text-slate-100 mb-2 uppercase tracking-wider">Mission Statement *</label>
                    <textarea
                      value={newTeam.description}
                      onChange={(e) => setNewTeam({ ...newTeam, description: e.target.value })}
                      className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 outline-none h-24"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-900 dark:text-slate-100 mb-2 uppercase tracking-wider">Scientific Themes</label>
                    <div className="flex flex-wrap gap-2">
                      {themeOptions.map(theme => (
                        <button
                          key={theme}
                          type="button"
                          onClick={() => {
                            const selected = newTeam.themes.includes(theme)
                              ? newTeam.themes.filter(t => t !== theme)
                              : [...newTeam.themes, theme];
                            setNewTeam({ ...newTeam, themes: selected });
                          }}
                          className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${newTeam.themes.includes(theme)
                            ? "bg-blue-900 text-white"
                            : "bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700"
                          }`}
                        >
                          {theme}
                        </button>
                      ))}
                    </div>
                    <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Select the scientific themes that define this research team.</p>
                  </div>

                  <div className="space-y-4">
                    <label className="block text-sm font-bold text-slate-900 dark:text-slate-100 mb-2 uppercase tracking-wider">Active Projects</label>
                    <div className="grid gap-4">
                      <input
                        type="text"
                        placeholder="Project name"
                        value={activeProjectDraft.name}
                        onChange={(e) => setActiveProjectDraft({ ...activeProjectDraft, name: e.target.value })}
                        className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 outline-none"
                      />
                      <textarea
                        placeholder="Mini description"
                        value={activeProjectDraft.description}
                        onChange={(e) => setActiveProjectDraft({ ...activeProjectDraft, description: e.target.value })}
                        className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 outline-none h-24"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!activeProjectDraft.name.trim()) {
                            toast.error("Active project name is required");
                            return;
                          }
                          setNewTeam({
                            ...newTeam,
                            activeProjects: [
                              ...newTeam.activeProjects,
                              {
                                name: activeProjectDraft.name.trim(),
                                description: activeProjectDraft.description.trim()
                              }
                            ]
                          });
                          setActiveProjectDraft({ name: "", description: "" });
                        }}
                        className="w-full inline-flex items-center justify-center gap-2 bg-blue-900 dark:bg-sky-600 text-white py-3 rounded-xl font-bold hover:bg-blue-800 dark:hover:bg-sky-500 transition-all"
                      >
                        Add Active Project
                      </button>
                    </div>
                    {newTeam.activeProjects.length > 0 && (
                      <div className="space-y-3 pt-4">
                        <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Added Active Projects</h4>
                        <div className="space-y-2">
                          {newTeam.activeProjects.map((project, idx) => (
                            <div key={`${project.name}-${idx}`} className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
                              <div className="flex justify-between gap-4 items-start">
                                <div>
                                  <p className="font-semibold text-slate-900 dark:text-slate-100">{project.name}</p>
                                  <p className="text-sm text-slate-600 dark:text-slate-400">{project.description || "No description provided."}</p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setNewTeam({
                                    ...newTeam,
                                    activeProjects: newTeam.activeProjects.filter((_, index) => index !== idx)
                                  })}
                                  className="text-red-600 hover:text-red-800"
                                >
                                  Remove
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <MemberSelector 
                    label="Team Leader (Select one)" 
                    multiple={false} 
                    selectedMembers={selectedLeader} 
                    setSelectedMembers={setSelectedLeader} 
                  />

                  <MemberSelector 
                    label="Team Members (Search and add multiple)" 
                    multiple={true} 
                    selectedMembers={selectedMembers} 
                    setSelectedMembers={setSelectedMembers} 
                  />

                  <button type="submit" className="w-full bg-blue-900 dark:bg-sky-600 text-white py-4 rounded-xl font-bold hover:shadow-xl transition-all">
                    ✓ Create Research Team
                  </button>
                </form>
              </div>
            )}

            {/* Other Add Tabs... */}
            {activeTab === "publications" && (
              <div className="max-w-3xl mx-auto">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-8">Add Scientific Publication</h2>
                <form onSubmit={handlePublicationSubmit} className="space-y-6">
                  <div>
                    <label className="block text-sm font-bold text-slate-900 dark:text-slate-100 mb-2 uppercase tracking-wider">Title *</label>
                    <input
                      type="text"
                      value={newPublication.title}
                      onChange={(e) => setNewPublication({ ...newPublication, title: e.target.value })}
                      className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 outline-none"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-bold text-slate-900 dark:text-slate-100 mb-2 uppercase tracking-wider">Year *</label>
                      <input
                        type="number"
                        value={newPublication.year}
                        onChange={(e) => setNewPublication({ ...newPublication, year: e.target.value })}
                        className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 outline-none"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-900 dark:text-slate-100 mb-2 uppercase tracking-wider">Journal/Publisher *</label>
                      <input
                        type="text"
                        value={newPublication.publisher}
                        onChange={(e) => setNewPublication({ ...newPublication, publisher: e.target.value })}
                        className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 outline-none"
                        required
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-bold text-slate-900 dark:text-slate-100 mb-2 uppercase tracking-wider">PDF Link *</label>
                      <input
                        type="url"
                        value={newPublication.pdfLink}
                        onChange={(e) => setNewPublication({ ...newPublication, pdfLink: e.target.value })}
                        className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 outline-none"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-900 dark:text-slate-100 mb-2 uppercase tracking-wider">Assigned Team *</label>
                      <select
                        value={newPublication.teamId}
                        onChange={(e) => setNewPublication({ ...newPublication, teamId: e.target.value })}
                        className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 outline-none"
                        required
                      >
                        <option value="">Select Team</option>
                        {allTeams.map(t => <option key={t._id} value={t._id}>{t.teamName}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-900 dark:text-slate-100 mb-2 uppercase tracking-wider">Publication Themes</label>
                      <div className="flex flex-wrap gap-2">
                        {themeOptions.map(theme => (
                          <button
                            key={theme}
                            type="button"
                            onClick={() => {
                              const selected = newPublication.tags.includes(theme)
                                ? newPublication.tags.filter(t => t !== theme)
                                : [...newPublication.tags, theme];
                              setNewPublication({ ...newPublication, tags: selected });
                            }}
                            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${newPublication.tags.includes(theme)
                              ? "bg-emerald-600 text-white"
                              : "bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700"
                            }`}
                          >
                            {theme}
                          </button>
                        ))}
                      </div>
                      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Tag this publication with the scientific themes it supports.</p>
                    </div>
                  </div>
                  <button type="submit" className="w-full bg-emerald-600 text-white py-4 rounded-xl font-bold hover:shadow-xl transition-all">
                    ✓ Add Approved Publication
                  </button>
                </form>
              </div>
            )}

            {/* News Tab */}
            {activeTab === "news" && (
              <div className="max-w-3xl mx-auto">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-8">Post New Lab Update</h2>
                <form onSubmit={handleNewsSubmit} className="space-y-6">
                  <div>
                    <label className="block text-sm font-bold text-slate-900 dark:text-slate-100 mb-2 uppercase tracking-wider">Headline *</label>
                    <input
                      type="text"
                      value={newNews.headline}
                      onChange={(e) => setNewNews({ ...newNews, headline: e.target.value })}
                      className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 outline-none"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-bold text-slate-900 dark:text-slate-100 mb-2 uppercase tracking-wider">Date *</label>
                      <input
                        type="date"
                        value={newNews.date}
                        onChange={(e) => setNewNews({ ...newNews, date: e.target.value })}
                        className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 outline-none"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-900 dark:text-slate-100 mb-2 uppercase tracking-wider">Category *</label>
                      <input
                        type="text"
                        value={newNews.category}
                        onChange={(e) => setNewNews({ ...newNews, category: e.target.value })}
                        className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 outline-none"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-900 dark:text-slate-100 mb-2 uppercase tracking-wider">📷 Featured Image</label>
                    <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-6 text-center hover:border-blue-400 dark:hover:border-blue-600 transition-colors">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleNewsImageChange}
                        className="hidden"
                        id="newsImageUpload"
                      />
                      <label htmlFor="newsImageUpload" className="cursor-pointer flex flex-col items-center gap-2">
                        {newNews.image ? (
                          <>
                            <img src={newNews.image} alt="Preview" className="max-h-32 rounded-lg" />
                            <p className="text-sm text-slate-500">Click to change image</p>
                          </>
                        ) : (
                          <>
                            <span className="material-symbols-outlined text-4xl text-slate-400">image</span>
                            <p className="text-slate-600 dark:text-slate-400 font-medium">Click or drag to upload image</p>
                            <p className="text-xs text-slate-500">PNG, JPG, GIF (Max 5MB)</p>
                          </>
                        )}
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-900 dark:text-slate-100 mb-2 uppercase tracking-wider">Full Story *</label>
                    <textarea
                      value={newNews.fullStory}
                      onChange={(e) => setNewNews({ ...newNews, fullStory: e.target.value })}
                      className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 outline-none h-24"
                      required
                    />
                  </div>
                  <button type="submit" className="w-full bg-purple-600 text-white py-4 rounded-xl font-bold hover:shadow-xl transition-all">
                    ✓ Publish News
                  </button>
                </form>
              </div>
            )}

            {/* Demands Tab */}
            {activeTab === "demands" && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-6">Pending Approvals</h2>
                {loadingDemands ? (
                  <div className="flex justify-center py-10"><div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full"></div></div>
                ) : pendingDemands.length === 0 ? (
                  <p className="text-center py-10 text-slate-500">No pending items found.</p>
                ) : (
                  <div className="grid gap-4">
                    {pendingDemands.map((pub) => (
                      <div key={pub._id} className="p-5 border border-slate-100 dark:border-slate-800 rounded-xl flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
                        <div className="flex-1">
                          <p className="font-bold text-blue-950 dark:text-slate-100">{pub.title}</p>
                          <p className="text-xs text-slate-500">By: {pub.createdBy?.fullName || "Researcher"}</p>
                          {pub.pdfLink && (
                            <a 
                              href={pub.pdfLink} 
                              target="_blank" 
                              rel="noopener noreferrer" 
                              className="text-xs text-blue-600 dark:text-sky-400 hover:underline mt-2 inline-flex items-center gap-1"
                            >
                              📄 View PDF
                            </a>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <button onClick={() => handleReview(pub._id, 'Approved')} className="bg-emerald-500 text-white px-4 py-1.5 rounded-lg text-xs font-bold hover:bg-emerald-600">Approve</button>
                          <button onClick={() => handleReview(pub._id, 'Rejected')} className="bg-red-500 text-white px-4 py-1.5 rounded-lg text-xs font-bold hover:bg-red-600">Reject</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "overview" && (
              <div className="text-center py-20">
                <span className="material-symbols-outlined text-6xl text-slate-300 mb-4">analytics</span>
                <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">Welcome to the Command Center</h3>
                <p className="text-slate-500 max-w-md mx-auto mt-2">Use the tabs above to manage your research laboratory data and approve new submissions.</p>
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

