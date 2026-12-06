import { useState } from "react";
import api from "../api/axios";
import { toast, ToastContainer } from "react-toastify";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function CreateTeam() {
  const [form, setForm] = useState({
    TeamName: "",
    LeaderName: "",
    ResearchFocus: "",
    TeamMembers: "",
    Description: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const submit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const payload = {
        ...form,
        TeamMembers: form.TeamMembers ? form.TeamMembers.split(",").map(m => m.trim()) : [],
        LeaderImage: "https://images.unsplash.com/photo-1519389403723-8fb761d15291?auto=format&fit=crop&q=80&w=2070",
        FullStory: form.Description // Using Description as FullStory for now
      };

      await api.post("/teams", payload);
      toast.success("Team created successfully! 🎉");

      // Reset form
      setForm({
        TeamName: "",
        LeaderName: "",
        ResearchFocus: "",
        TeamMembers: "",
        Description: "",
      });
    } catch (error) {
      toast.error("Error creating team: " + (error.response?.data?.message || error.message));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Navbar />
      <ToastContainer />
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-16 px-4 pt-32 transition-colors duration-300">
        <div className="max-w-3xl mx-auto mb-12 text-center">
          <h1 className="text-4xl font-sans font-bold text-blue-950 dark:text-slate-100 mb-4">Create Research Team</h1>
          <p className="text-slate-600 dark:text-slate-400 text-lg">Establish a new research division in our laboratory</p>
        </div>

        <div className="max-w-3xl mx-auto bg-white dark:bg-slate-900 rounded-2xl shadow-xl p-8 md:p-12 border border-slate-200 dark:border-slate-800 transition-colors">
          <form onSubmit={submit}>
            <div className="mb-6">
              <label className="block text-sm font-bold text-slate-900 dark:text-slate-100 mb-2 uppercase tracking-wider">
                👥 Team Name
              </label>
              <input
                type="text"
                name="TeamName"
                className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500"
                placeholder="e.g., Artificial Intelligence & Machine Learning"
                value={form.TeamName}
                onChange={handleChange}
                required
              />
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-500">Unique name for your research group</p>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-bold text-slate-900 dark:text-slate-100 mb-2 uppercase tracking-wider">
                👨‍⚕️ Team Lead Name
              </label>
              <input
                type="text"
                name="LeaderName"
                className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500"
                placeholder="e.g., Dr. John Smith"
                value={form.LeaderName}
                onChange={handleChange}
                required
              />
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-500">Name of the Professor or Senior Researcher</p>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-bold text-slate-900 dark:text-slate-100 mb-2 uppercase tracking-wider">
                🎯 Research Focus
              </label>
              <textarea
                name="ResearchFocus"
                className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500 min-h-[100px]"
                placeholder="Describe the core mission and research focus of your team..."
                value={form.ResearchFocus}
                onChange={handleChange}
                required
              />
            </div>

            <div className="mb-6">
              <label className="block text-sm font-bold text-slate-900 dark:text-slate-100 mb-2 uppercase tracking-wider">
                📄 Team Description
              </label>
              <textarea
                name="Description"
                className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500 min-h-[120px]"
                placeholder="Full story and mission..."
                value={form.Description}
                onChange={handleChange}
                required
              />
            </div>

            <div className="mb-8">
              <label className="block text-sm font-bold text-slate-900 dark:text-slate-100 mb-2 uppercase tracking-wider">
                👥 Team Members
              </label>
              <textarea
                name="TeamMembers"
                className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500 min-h-[100px]"
                placeholder="Enter member names separated by commas&#10;e.g., Prof. Alice, Dr. Bob, PhD Student Carol"
                value={form.TeamMembers}
                onChange={handleChange}
              />
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-500">Add team members - separate each name with a comma</p>
            </div>

            <div className="pt-6 border-t border-slate-200 dark:border-slate-800">
              <button
                type="submit"
                className="w-full bg-blue-900 dark:bg-sky-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-800 dark:hover:bg-sky-500 transition-all active:scale-[0.98] shadow-lg disabled:opacity-60 disabled:cursor-not-allowed"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Creating Team..." : "✓ Create Team"}
              </button>
            </div>
          </form>
        </div>
      </div>
      <Footer />
    </>
  );
}