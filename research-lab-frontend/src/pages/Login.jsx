import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import loginImg from "../assets/login.png";
import { useTranslation } from "react-i18next";
import { useAuth } from "../contexts/AuthContext";

export default function Login() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { login, register } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [formValues, setFormValues] = useState({
    fullName: "",
    affiliation: "",
    role: "PhD Student",
    email: "",
    password: "",
    confirmPassword: "",
    keepSignedIn: false,
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (key, value) => {
    setFormValues((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (!formValues.email || !formValues.password) {
        throw new Error(t("auth.error_email_pw"));
      }

      if (isRegister) {
        if (!formValues.fullName || !formValues.affiliation) {
          throw new Error(t("auth.error_complete_fields"));
        }
        if (formValues.password !== formValues.confirmPassword) {
          throw new Error(t("auth.error_pw_match"));
        }
        
        await register({
          fullName: formValues.fullName,
          email: formValues.email,
          password: formValues.password,
          role: formValues.role,
          affiliation: formValues.affiliation
        });
      } else {
        await login(formValues.email, formValues.password);
      }
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100 overflow-x-hidden transition-colors duration-300">
      <Navbar />

      <main className="min-h-screen flex items-stretch pt-20">
        <section className="hidden lg:flex lg:w-1/2 relative items-center justify-center overflow-hidden">
          <div className="absolute inset-0 z-0">
            <img
              className="w-full h-full object-cover grayscale-[20%] contrast-110"
              src={loginImg}
              alt={t("footer.brand_name")}
            />
            <div className="absolute inset-0 bg-blue-900/25 backdrop-multiply" />
            <div className="absolute inset-0 bg-gradient-to-tr from-blue-900 via-blue-900/20 to-transparent" />
          </div>
        </section>

        <section className="w-full lg:w-1/2 bg-slate-50 dark:bg-slate-900 flex items-center justify-center p-8 md:p-16 lg:p-24 transition-colors duration-300">
          <div className="w-full max-w-md">
            <div className="mb-12">
              <h1 className="font-sans text-4xl text-blue-900 dark:text-slate-100 mb-2">{isRegister ? t("auth.register_title") : t("auth.login_title")}</h1>
              <p className="text-slate-600 dark:text-slate-400 text-lg">
                {isRegister
                  ? t("auth.register_subtitle")
                  : t("auth.login_subtitle")}
              </p>
            </div>

            <div className="flex space-x-8 mb-8 border-b border-slate-300/20">
              <button
                type="button"
                onClick={() => setIsRegister(false)}
                className={`pb-4 text-sm font-semibold transition-all ${isRegister ? "text-slate-500 dark:text-slate-400 hover:text-blue-900 dark:hover:text-sky-400" : "border-b-2 border-blue-900 dark:border-sky-500 text-blue-900 dark:text-sky-400"}`}
              >
                {t("auth.login_tab")}
              </button>
              <button
                type="button"
                onClick={() => setIsRegister(true)}
                className={`pb-4 text-sm font-semibold transition-all ${isRegister ? "border-b-2 border-blue-900 dark:border-sky-500 text-blue-900 dark:text-sky-400" : "text-slate-500 dark:text-slate-400 hover:text-blue-900 dark:hover:text-sky-400"}`}
              >
                {t("auth.register_tab")}
              </button>
            </div>

            <form className="space-y-6" onSubmit={handleSubmit}>
              {isRegister && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-secondary mb-2 tracking-wider uppercase" htmlFor="fullName">
                      {t("auth.full_name")}
                    </label>
                    <input
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 transition-all placeholder:text-slate-400 dark:placeholder:text-slate-600"
                      id="fullName"
                      placeholder={t("auth.placeholder_name")}
                      type="text"
                      value={formValues.fullName}
                      onChange={(e) => handleChange("fullName", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-secondary mb-2 tracking-wider uppercase" htmlFor="affiliation">
                      {t("auth.affiliation")}
                    </label>
                    <input
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 transition-all placeholder:text-slate-400 dark:placeholder:text-slate-600"
                      id="affiliation"
                      placeholder={t("auth.placeholder_inst")}
                      type="text"
                      value={formValues.affiliation}
                      onChange={(e) => handleChange("affiliation", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-secondary mb-2 tracking-wider uppercase" htmlFor="role">
                      {t("auth.role")}
                    </label>
                    <select
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 transition-all"
                      id="role"
                      value={formValues.role}
                      onChange={(e) => handleChange("role", e.target.value)}
                    >
                      <option value="Professor">Professor</option>
                      <option value="Doctor">Doctor</option>
                      <option value="PhD Student">PhD Student</option>
                    </select>
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-2 tracking-wider uppercase" htmlFor="email">
                  {t("auth.email")}
                </label>
                <input
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 transition-all placeholder:text-slate-400 dark:placeholder:text-slate-600"
                  id="email"
                  placeholder={t("auth.placeholder_email")}
                  type="email"
                  value={formValues.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-secondary mb-2 tracking-wider uppercase" htmlFor="password">
                  {t("auth.password")}
                </label>
                <input
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 transition-all placeholder:text-slate-400 dark:placeholder:text-slate-600"
                  id="password"
                  placeholder="••••••••"
                  type="password"
                  value={formValues.password}
                  onChange={(e) => handleChange("password", e.target.value)}
                />
              </div>

              {isRegister && (
                <div>
                  <label className="block text-xs font-bold text-secondary mb-2 tracking-wider uppercase" htmlFor="confirmPassword">
                    {t("auth.confirm_password")}
                  </label>
                  <input
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-sky-400 dark:text-slate-100 transition-all placeholder:text-slate-400 dark:placeholder:text-slate-600"
                    id="confirmPassword"
                    placeholder="••••••••"
                    type="password"
                    value={formValues.confirmPassword}
                    onChange={(e) => handleChange("confirmPassword", e.target.value)}
                  />
                </div>
              )}

              <div className="flex items-center justify-between">
                <label className="flex items-center space-x-2 cursor-pointer group">
                  <input
                    className="w-4 h-4 rounded border-slate-300 dark:border-slate-700 text-blue-900 dark:text-sky-600 focus:ring-blue-900 dark:bg-slate-800"
                    type="checkbox"
                    checked={formValues.keepSignedIn}
                    onChange={(e) => handleChange("keepSignedIn", e.target.checked)}
                  />
                  <span className="text-sm text-slate-600 dark:text-slate-400">{t("auth.keep_signed_in")}</span>
                </label>
                {!isRegister && (
                  <a className="text-sm font-semibold text-blue-900 dark:text-sky-400 hover:text-blue-700 dark:hover:text-sky-300 transition-colors" href="#">
                    {t("auth.forgot_password")}
                  </a>
                )}
              </div>

              {error && <p className="text-sm text-red-600">{error}</p>}

              <button
                className="w-full bg-blue-900 dark:bg-sky-600 text-white py-4 rounded-lg font-semibold flex items-center justify-center space-x-2 hover:bg-blue-700 dark:hover:bg-sky-500 transition-all active:scale-[0.98] shadow-lg"
                type="submit"
              >
                <span>{isRegister ? t("auth.create_account") : t("auth.sign_in")}</span>
                <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </button>
            </form>

            <div className="mt-12 p-6 bg-slate-100/50 dark:bg-slate-800 rounded-2xl relative overflow-hidden group border border-slate-200 dark:border-slate-700 transition-colors duration-300">
              <div className="absolute top-0 left-0 w-1 h-full bg-slate-300 dark:bg-slate-600" />
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-full shadow-sm">
                  <span className="material-symbols-outlined text-blue-900 dark:text-sky-400">school</span>
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{t("auth.inst_access")}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">{t("auth.inst_access_desc")}</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
