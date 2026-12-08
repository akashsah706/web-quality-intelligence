
import { BrowserRouter, Routes, Route } from "react-router-dom";

import { ThemeProvider } from "./context/ThemeContext";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";

import Dashboard from "./pages/Dashboard";
import WebsiteAnalyzer from "./pages/WebsiteAnalyzer";
import AuditHistory from "./pages/AuditHistory";
import Settings from "./pages/Settings";
import DetailedAuditReport from "./pages/DetailedAuditReport";

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <div className="flex min-h-screen bg-gray-100 text-gray-900 dark:bg-[#0b1120] dark:text-white">

          <Sidebar />

          <div className="flex min-w-0 flex-1 flex-col">

            <Navbar />

            <main className="flex-1 p-6">

              <Routes>
                <Route path="/" element={<Dashboard />} />

                <Route
                  path="/analyzer"
                  element={<WebsiteAnalyzer />}
                />

                <Route
                  path="/history"
                  element={<AuditHistory />}
                />

                <Route
                  path="/settings"
                  element={<Settings />}
                />

                {/* Detailed Audit Report */}
                <Route
                  path="/report/:id"
                  element={<DetailedAuditReport />}
                />

              </Routes>

            </main>

          </div>

        </div>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
