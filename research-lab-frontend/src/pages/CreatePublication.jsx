import { useState } from "react";
import api from "../api/axios";
import { useAuth } from "../contexts/AuthContext";
import { toast, ToastContainer } from "react-toastify";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function CreatePublication() {
  const { user } = useAuth();
  const [form, setForm] = useState({
    Title: "",
    Authors: "",
    Year: new Date().getFullYear(),
    Publisher: "",
    PDF_Link: "",
    teamTag: "",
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
        Status: user?.role === "admin" ? "approved" : "pending"
      };

      await api.post("/publications", payload);
      toast.success(user?.role === "admin" ? "Publication added successfully! 🎉" : "Publication submitted for approval! ⏳");

      // Reset form
      setForm({
        Title: "",
        Authors: "",
        Year: new Date().getFullYear(),
        Publisher: "",
        PDF_Link: "",
        teamTag: "",
      });
    } catch (error) {
      toast.error("Error: " + (error.response?.data?.message || error.message));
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
          <h1 className="text-4xl font-sans font-bold text-blue-950 dark:text-slate-100 mb-4">Add Research Publication</h1>
          <p className="text-slate-600 dark:text-slate-400 text-lg">Register a new peer-reviewed paper or conference presentation</p>
        </div>

        <div className="max-w-3xl mx-auto bg-white dark:bg-slate-900 rounded-2xl shadow-xl p-8 md:p-12 border border-slate-200 dark:border-slate-800 transition-colors">
          <form onSubmit={submit}>
            <div className="mb-6">
              <label className="block text-sm font-bold text-slate-900 dark:text-slate-100 mb-2 uppercase tracking-wider">
                📄 Publication Title
              </label>
              <input
                type="text"
                name="Title"
                className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500"
                placeholder="Enter the full title of the research paper"
                value={form.Title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="mb-6">
              <label className="block text-sm font-bold text-slate-900 dark:text-slate-100 mb-2 uppercase tracking-wider">
                👥 Authors
              </label>
              <textarea
                name="Authors"
                className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500 min-h-[120px]"
                placeholder="Enter author names separated by commas&#10;e.g., John Smith, Jane Doe, Robert Johnson"
                value={form.Authors}
                onChange={handleChange}
                required
              />
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-500">List all contributing authors separated by commas</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-sm font-bold text-slate-900 dark:text-slate-100 mb-2 uppercase tracking-wider">
                  📅 Publication Year
                </label>
                <input
                  type="number"
                  name="Year"
                  className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500"
                  placeholder="e.g., 2024"
                  min="1990"
                  max={new Date().getFullYear()}
                  value={form.Year}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-900 dark:text-slate-100 mb-2 uppercase tracking-wider">
                  🏢 Publisher/Journal/Conference
                </label>
                <input
                  type="text"
                  name="Publisher"
                  className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500"
                  placeholder="e.g., Nature Machine Intelligence"
                  value={form.Publisher}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-bold text-slate-900 dark:text-slate-100 mb-2 uppercase tracking-wider">
                🔗 PDF Link
              </label>
              <input
                type="url"
                name="PDF_Link"
                className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500"
                placeholder="https://example.com/paper.pdf"
                value={form.PDF_Link}
                onChange={handleChange}
                required
              />
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-500">Direct link to the publication PDF</p>
            </div>

            <div className="mb-8">
              <label className="block text-sm font-bold text-slate-900 dark:text-slate-100 mb-2 uppercase tracking-wider">
                🏷️ Associated Team (Optional)
              </label>
              <input
                type="text"
                name="teamTag"
                className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500"
                placeholder="e.g., AI & Machine Learning Team"
                value={form.teamTag}
                onChange={handleChange}
              />
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-500">Link this publication to a specific research team</p>
            </div>

            <div className="pt-6 border-t border-slate-200 dark:border-slate-800">
              <button
                type="submit"
                className="w-full bg-blue-900 dark:bg-sky-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-800 dark:hover:bg-sky-500 transition-all active:scale-[0.98] shadow-lg disabled:opacity-60 disabled:cursor-not-allowed"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Adding Publication..." : "✓ Add Publication"}
              </button>
            </div>
          </form>
        </div>
      </div>
      <Footer />
    </>
  );
}