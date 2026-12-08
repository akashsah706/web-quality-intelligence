
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Globe,
  Gauge,
  ArrowUpRight,
  Accessibility,
  Search,
  Activity,
} from "lucide-react";

interface AnalysisResult {
  success: boolean;
  message: string;
  url: string;
  strategy: string;
  scores: {
    performance: number;
    accessibility: number;
    bestPractices: number;
    seo: number;
  };
}

function Dashboard() {
  const navigate = useNavigate();

  // Load latest analysis from localStorage
  const [analysis] = useState<AnalysisResult | null>(() => {
    const savedAnalysis = localStorage.getItem(
      "webiq-latest-analysis"
    );

    if (!savedAnalysis) {
      return null;
    }

    try {
      return JSON.parse(savedAnalysis) as AnalysisResult;
    } catch {
      return null;
    }
  });

  // Dashboard statistics
  const stats = [
    {
      title: "Total Websites",
      value: analysis ? "1" : "0",
      icon: Globe,
    },
    {
      title: "Performance",
      value: analysis
        ? `${analysis.scores.performance}`
        : "--",
      icon: Gauge,
    },
    {
      title: "Accessibility",
      value: analysis
        ? `${analysis.scores.accessibility}`
        : "--",
      icon: Accessibility,
    },
    {
      title: "SEO Score",
      value: analysis
        ? `${analysis.scores.seo}`
        : "--",
      icon: Search,
    },
  ];

  // Score details
  const scoreDetails = [
    {
      title: "Performance",
      score: analysis?.scores.performance,
    },
    {
      title: "Accessibility",
      score: analysis?.scores.accessibility,
    },
    {
      title: "Best Practices",
      score: analysis?.scores.bestPractices,
    },
    {
      title: "SEO",
      score: analysis?.scores.seo,
    },
  ];

  return (
    <div className="space-y-8">

      {/* Dashboard Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">
            Overview
          </h1>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Here's what's happening with your websites.
          </p>
        </div>

        <button
          onClick={() => navigate("/analyzer")}
          className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-medium text-white hover:bg-blue-700"
        >
          + Analyze Website
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-[#111827]"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {stat.title}
                </p>

                <Icon
                  size={21}
                  className="text-blue-500"
                />
              </div>

              <div className="mt-4 flex items-end justify-between">
                <h2 className="text-3xl font-bold">
                  {stat.value}
                </h2>

                {analysis && (
                  <span className="flex items-center text-sm text-green-500">
                    <ArrowUpRight size={16} />
                    Latest
                  </span>
                )}
              </div>
            </div>
          );
        })}

      </div>

      {/* Performance Overview and Recent Activity */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">

        {/* Performance Overview */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-[#111827] xl:col-span-2">

          <h2 className="text-lg font-semibold">
            Performance Overview
          </h2>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Latest website audit scores.
          </p>

          {analysis ? (
            <div className="mt-7 space-y-6">

              {scoreDetails.map((item) => (
                <div key={item.title}>

                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm font-medium">
                      {item.title}
                    </span>

                    <span className="text-sm font-semibold">
                      {item.score}/100
                    </span>
                  </div>

                  <div className="h-2.5 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                    <div
                      className={`h-full rounded-full ${
                        (item.score ?? 0) >= 90
                          ? "bg-green-500"
                          : (item.score ?? 0) >= 50
                          ? "bg-yellow-500"
                          : "bg-red-500"
                      }`}
                      style={{
                        width: `${item.score ?? 0}%`,
                      }}
                    />
                  </div>

                </div>
              ))}

            </div>
          ) : (
            <div className="mt-8 flex h-52 flex-col items-center justify-center rounded-lg border border-dashed border-gray-300 dark:border-gray-700">

              <Activity
                size={35}
                className="mb-3 text-gray-400"
              />

              <p className="text-sm text-gray-500 dark:text-gray-400">
                No analysis data available.
              </p>

              <button
                onClick={() => navigate("/analyzer")}
                className="mt-3 text-sm font-medium text-blue-500 hover:text-blue-600"
              >
                Analyze your first website
              </button>

            </div>
          )}

        </div>

        {/* Recent Activity */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-[#111827]">

          <h2 className="text-lg font-semibold">
            Recent Activity
          </h2>

          {analysis ? (
            <div className="mt-5 space-y-5">

              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-blue-100 p-2 dark:bg-blue-500/10">
                  <Globe
                    size={19}
                    className="text-blue-500"
                  />
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-medium">
                    Website audit completed
                  </p>

                  <p className="mt-1 break-all text-xs text-gray-500 dark:text-gray-400">
                    {analysis.url}
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    Strategy: {analysis.strategy}
                  </p>
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4 dark:border-gray-700">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {analysis.message}
                </p>
              </div>

            </div>
          ) : (
            <p className="mt-5 text-sm text-gray-500 dark:text-gray-400">
              No recent activity yet. Analyze a website to see your activity here.
            </p>
          )}

        </div>

      </div>

      {/* Latest Analyzed Website */}
      {analysis && (
        <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-[#111827]">

          <h2 className="text-lg font-semibold">
            Latest Analyzed Website
          </h2>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">

            <div className="flex items-center gap-3">
              <Globe
                size={22}
                className="text-blue-500"
              />

              <div>
                <p className="break-all text-sm font-medium">
                  {analysis.url}
                </p>

                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  Mobile Analysis
                </p>
              </div>
            </div>

            <button
              onClick={() => navigate("/analyzer")}
              className="text-sm font-medium text-blue-500 hover:text-blue-600"
            >
              Analyze Again →
            </button>

          </div>

        </div>
      )}

    </div>
  );
}

export default Dashboard;
