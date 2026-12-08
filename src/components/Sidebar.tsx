
import {
  LayoutDashboard,
  Globe,
  History,
  Settings,
  ShieldCheck,
} from "lucide-react";

import { NavLink } from "react-router-dom";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard, path: "/" },
  { name: "Website Analyzer", icon: Globe, path: "/analyzer" },
  { name: "Audit History", icon: History, path: "/history" },
  { name: "Settings", icon: Settings, path: "/settings" },
];

function Sidebar() {
  return (
    <aside className="hidden w-64 shrink-0 border-r border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-[#111827] md:flex md:flex-col">

      <div className="mb-10 flex items-center gap-3">
        <div className="rounded-lg bg-blue-600 p-2">
          <ShieldCheck size={24} color="white" />
        </div>

        <div>
          <h1 className="text-lg font-bold">WebIQ</h1>
          <p className="text-xs text-gray-500">
            Quality Intelligence
          </p>
        </div>
      </div>

      <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-gray-400">
        Main Menu
      </p>

      <nav className="flex flex-col gap-2">

        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-4 py-3 text-sm transition ${
                  isActive
                    ? "bg-blue-600 text-white"
                    : "text-gray-500 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                }`
              }
            >
              <Icon size={19} />
              {item.name}
            </NavLink>
          );
        })}

      </nav>

      <div className="mt-auto rounded-xl bg-blue-50 p-4 dark:bg-blue-950">
        <p className="text-sm font-semibold text-blue-700 dark:text-blue-300">
          Website Health
        </p>

        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
          Keep your website fast, secure and reliable.
        </p>
      </div>

    </aside>
  );
}

export default Sidebar;
