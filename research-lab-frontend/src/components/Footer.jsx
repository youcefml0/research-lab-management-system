import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

export default function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="bg-white dark:bg-slate-900 w-full mt-auto border-t border-slate-100 dark:border-slate-800 shadow-[0_-5px_25px_rgba(0,0,0,0.03)] transition-colors duration-300">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 px-6 md:px-10 py-12 w-full max-w-screen-2xl mx-auto">
        {/* Brand Section */}
        <div className="flex flex-col gap-4">
          <div className="text-lg font-headline font-semibold text-blue-900 dark:text-sky-400">
            {t("footer.brand_name")}
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 font-label tracking-tight leading-relaxed">
            {t("footer.tagline")}
          </p>
        </div>

        {/* Resources */}
        <div className="flex flex-col gap-4">
          <h4 className="text-[11px] font-bold text-blue-900 dark:text-slate-100 uppercase tracking-wider opacity-80">
            {t("footer.resources")}
          </h4>
          <div className="flex flex-col gap-2.5">
            <Link
              to="#"
              className="text-slate-600 dark:text-slate-400 text-xs font-medium hover:text-blue-900 dark:hover:text-sky-400 transition-colors"
            >
              {t("footer.research_portals")}
            </Link>
            <Link
              to="#"
              className="text-slate-600 dark:text-slate-400 text-xs font-medium hover:text-blue-900 dark:hover:text-sky-400 transition-colors"
            >
              {t("footer.archive")}
            </Link>
          </div>
        </div>

        {/* Institution */}
        <div className="flex flex-col gap-4">
          <h4 className="text-[11px] font-bold text-blue-900 dark:text-slate-100 uppercase tracking-wider opacity-80">
            {t("footer.institution")}
          </h4>
          <div className="flex flex-col gap-2.5">
            <Link
              to="#"
              className="text-slate-600 dark:text-slate-400 text-xs font-medium hover:text-blue-900 dark:hover:text-sky-400 transition-colors"
            >
              {t("footer.legal_policy")}
            </Link>
            <Link
              to="#"
              className="text-slate-600 dark:text-slate-400 text-xs font-medium hover:text-blue-900 dark:hover:text-sky-400 transition-colors"
            >
              {t("footer.ethics_committee")}
            </Link>
          </div>
        </div>

        {/* Connect */}
        <div className="flex flex-col gap-4">
          <h4 className="text-[11px] font-bold text-blue-900 dark:text-slate-100 uppercase tracking-wider opacity-80">
            {t("footer.connect")}
          </h4>
          <div className="flex flex-col gap-2.5">
            <Link
              to="#"
              className="text-slate-600 dark:text-slate-400 text-xs font-medium hover:text-blue-900 dark:hover:text-sky-400 transition-colors"
            >
              {t("footer.contact")}
            </Link>
            <p className="text-[11px] text-slate-500 dark:text-slate-500 mt-4 leading-relaxed font-medium">
              © 2024 {t("footer.brand_name")}. {t("footer.rights")}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

