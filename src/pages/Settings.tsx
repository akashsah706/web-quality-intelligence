
import { useState } from "react";
import {
  Palette,
  Monitor,
  Smartphone,
  Laptop,
  Database,
  Trash2,
  Settings as SettingsIcon,
  Check,
} from "lucide-react";

import { useTheme } from "../context/ThemeContext";

function Settings() {
  const { theme, toggleTheme } = useTheme();

  const [strategy, setStrategy] = useState(
    localStorage.getItem("webiq-default-strategy") || "mobile"
  );

  const [message, setMessage] = useState("");

  // Change default analysis strategy
  const handleStrategyChange = (value: string) => {
    setStrategy(value);

    localStorage.setItem(
      "webiq-default-strategy",
      value
    );

    setMessage("Analysis preference updated successfully!");
  };

  // Clear all audit history
  const handleClearHistory = () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete all audit history?"
    );

    if (!confirmed) return;

    localStorage.removeItem("webiq-analysis-history");
    localStorage.removeItem("webiq-latest-analysis");

    setMessage("All audit history cleared successfully!");
  };

  return (
    <div className="space-y-8">

      {/* Page Header */}
      <div>
        <div className="flex items-center gap-3">
          <SettingsIcon size={26} className="text-blue-500" />

          <h1 className="text-2xl font-bold">
            Settings
          </h1>
        </div>

        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          Manage your WebIQ application preferences.
        </p>
      </div>

      {/* Success Message */}
      {message && (
        <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700 dark:border-green-900 dark:bg-green-950 dark:text-green-400">
          <Check size={18} />
          {message}
        </div>
      )}

      {/* Appearance Settings */}
      <section className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-[#111827]">

        <div className="mb-5 flex items-center gap-3">
          <Palette className="text-blue-500" size={22} />

          <div>
            <h2 className="font-semibold">
              Appearance
            </h2>

            <p className="text-sm text-gray-500 dark:text-gray-400">
              Customize your application theme.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">

          <div>
            <p className="text-sm font-medium">
              Current Theme
            </p>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {theme === "dark" ? "Dark Mode" : "Light Mode"}
            </p>
          </div>

          <button
            onClick={toggleTheme}
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            Switch to {theme === "dark" ? "Light" : "Dark"} Mode
          </button>

        </div>

      </section>

      {/* Analysis Preferences */}
      <section className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-[#111827]">

        <div className="mb-5 flex items-center gap-3">
          <Monitor className="text-blue-500" size={22} />

          <div>
            <h2 className="font-semibold">
              Analysis Preferences
            </h2>

            <p className="text-sm text-gray-500 dark:text-gray-400">
              Choose your default website analysis strategy.
            </p>
          </div>
        </div>

        <p className="mb-3 text-sm font-medium">
          Default Strategy
        </p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

          <button
            onClick={() => handleStrategyChange("mobile")}
            className={`flex items-center gap-3 rounded-lg border p-4 text-left transition ${
              strategy === "mobile"
                ? "border-blue-500 bg-blue-50 dark:bg-blue-950/30"
                : "border-gray-200 dark:border-gray-700"
            }`}
          >
            <Smartphone className="text-blue-500" size={24} />

            <div>
              <p className="font-medium">
                Mobile
              </p>

              <p className="text-xs text-gray-500 dark:text-gray-400">
                Analyze mobile performance.
              </p>
            </div>

            {strategy === "mobile" && (
              <Check className="ml-auto text-blue-500" size={18} />
            )}
          </button>

          <button
            onClick={() => handleStrategyChange("desktop")}
            className={`flex items-center gap-3 rounded-lg border p-4 text-left transition ${
              strategy === "desktop"
                ? "border-blue-500 bg-blue-50 dark:bg-blue-950/30"
                : "border-gray-200 dark:border-gray-700"
            }`}
          >
            <Laptop className="text-blue-500" size={24} />

            <div>
              <p className="font-medium">
                Desktop
              </p>

              <p className="text-xs text-gray-500 dark:text-gray-400">
                Analyze desktop performance.
              </p>
            </div>

            {strategy === "desktop" && (
              <Check className="ml-auto text-blue-500" size={18} />
            )}
          </button>

        </div>

      </section>

      {/* Data Management */}
      <section className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-[#111827]">

        <div className="mb-5 flex items-center gap-3">
          <Database className="text-blue-500" size={22} />

          <div>
            <h2 className="font-semibold">
              Data Management
            </h2>

            <p className="text-sm text-gray-500 dark:text-gray-400">
              Manage your locally saved analysis data.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">

          <div>
            <p className="text-sm font-medium">
              Clear Audit History
            </p>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Permanently delete all saved audit records.
            </p>
          </div>

          <button
            onClick={handleClearHistory}
            className="flex items-center gap-2 rounded-lg border border-red-300 px-4 py-2.5 text-sm font-medium text-red-500 hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-950"
          >
            <Trash2 size={17} />
            Clear Data
          </button>

        </div>

      </section>

    </div>
  );
}

export default Settings;
