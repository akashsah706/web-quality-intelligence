
import { Bell, Moon, Sun, UserCircle } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { useLocation } from "react-router-dom";

function Navbar() {
  const { theme, toggleTheme } = useTheme();

  // Get current URL
  const location = useLocation();

  // Dynamic page title
  const pageTitle =
    location.pathname === "/analyzer"
      ? "Website Analyzer"
      : location.pathname === "/history"
        ? "Audit History"
        : location.pathname === "/settings"
          ? "Settings"
          : "Dashboard";

  // Dynamic page description
  const pageDescription =
    location.pathname === "/analyzer"
      ? "Analyze your website performance"
      : location.pathname === "/history"
        ? "View your previous audit reports"
        : location.pathname === "/settings"
          ? "Manage your application settings"
          : "Monitor your website performance";

  return (
    <header className="flex h-20 items-center justify-between border-b border-gray-200 bg-white px-6 dark:border-gray-800 dark:bg-[#111827]">

      {/* Left Section */}
      <div>
        <h2 className="text-lg font-semibold">
          {pageTitle}
        </h2>

        <p className="text-xs text-gray-500 dark:text-gray-400">
          {pageDescription}
        </p>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-4">

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-gray-800"
          aria-label="Toggle theme"
        >
          {theme === "dark" ? (
            <Sun size={20} />
          ) : (
            <Moon size={20} />
          )}
        </button>

        {/* Notifications */}
        <button
          className="rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-gray-800"
          aria-label="Notifications"
        >
          <Bell size={20} />
        </button>

        {/* User Profile */}
        <UserCircle size={27} />

      </div>
    </header>
  );
}

export default Navbar;
