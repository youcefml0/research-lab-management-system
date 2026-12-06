import { useState, useEffect } from "react";
import api from "../api/axios";

export default function MemberSelector({ selectedMembers, setSelectedMembers, multiple = true, label = "Select Members" }) {
  const [researchers, setResearchers] = useState([]);
  const [search, setSearch] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const fetchResearchers = async () => {
      try {
        const { data } = await api.get("/researchers");
        setResearchers(data);
      } catch (err) {
        console.error("Failed to fetch researchers", err);
      }
    };
    fetchResearchers();
  }, []);

  const filtered = researchers.filter(r => 
    r.fullName.toLowerCase().includes(search.toLowerCase()) &&
    (multiple ? !selectedMembers.some(sm => sm._id === r._id) : selectedMembers?._id !== r._id)
  );

  const handleSelect = (researcher) => {
    if (multiple) {
      setSelectedMembers([...selectedMembers, researcher]);
    } else {
      setSelectedMembers(researcher);
    }
    setSearch("");
    setIsOpen(false);
  };

  const removeMember = (id) => {
    if (multiple) {
      setSelectedMembers(selectedMembers.filter(m => m._id !== id));
    } else {
      setSelectedMembers(null);
    }
  };

  return (
    <div className="relative mb-6">
      <label className="block text-sm font-bold text-slate-900 dark:text-slate-100 mb-2 uppercase tracking-wider">
        {label}
      </label>
      
      {/* Selected Members Chips */}
      <div className="flex flex-wrap gap-2 mb-3">
        {multiple ? (
          selectedMembers.map(m => (
            <div key={m._id} className="flex items-center gap-2 bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-sky-300 px-3 py-1.5 rounded-lg text-sm font-bold">
              <span>{m.fullName}</span>
              <button type="button" onClick={() => removeMember(m._id)} className="hover:text-red-500 transition-colors">
                <span className="material-symbols-outlined text-sm">close</span>
              </button>
            </div>
          ))
        ) : (
          selectedMembers && (
            <div className="flex items-center gap-2 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300 px-3 py-1.5 rounded-lg text-sm font-bold">
              <span>{selectedMembers.fullName}</span>
              <button type="button" onClick={() => removeMember(selectedMembers._id)} className="hover:text-red-500 transition-colors">
                <span className="material-symbols-outlined text-sm">close</span>
              </button>
            </div>
          )
        )}
      </div>

      {/* Search Input */}
      <div className="relative">
        <input
          type="text"
          placeholder="Search researchers by name..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 outline-none transition-all"
        />
        <span className="absolute right-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400">search</span>
        
        {/* Dropdown */}
        {isOpen && search.length > 0 && (
          <div className="absolute z-50 w-full mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl max-h-60 overflow-y-auto">
            {filtered.length === 0 ? (
              <div className="p-4 text-center text-slate-500">No researchers found</div>
            ) : (
              filtered.map(r => (
                <button
                  key={r._id}
                  type="button"
                  onClick={() => handleSelect(r)}
                  className="w-full flex items-center gap-3 p-4 hover:bg-slate-50 dark:hover:bg-slate-800 text-left transition-colors border-b last:border-none border-slate-100 dark:border-slate-800"
                >
                  <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-bold uppercase">
                    {r.fullName.charAt(0)}
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 dark:text-slate-100 text-sm">{r.fullName}</p>
                    <p className="text-xs text-slate-500 uppercase">{r.title || r.role}</p>
                  </div>
                </button>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
