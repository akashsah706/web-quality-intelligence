
import { useState, useEffect, Fragment } from "react";
import { useNavigate } from "react-router-dom";

import {
  Globe,
  Trash2,
  Search,
  History,
  ChevronDown,
  ChevronUp,
  Activity,
  FileText,
  RefreshCw,
} from "lucide-react";

interface AuditItem {
  _id: string;
  success: boolean;
  message: string;
  url: string;
  strategy: string;
  analyzedAt: string;

  scores: {
    performance: number;
    accessibility: number;
    bestPractices: number;
    seo: number;
  };

  metrics?: {
    lcp: number | null;
    cls: number | null;
    inp: number | null;
    tbt: number | null;
    fcp: number | null;
    speedIndex: number | null;
  };
}

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function AuditHistory() {
  const navigate = useNavigate();

  const [history, setHistory] = useState<AuditItem[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isClearing, setIsClearing] = useState(false);

  // Load audits from MongoDB
  const fetchHistory = async () => {
    try {
      setIsLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/api/audits`);
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load audit history.");
      }

      setHistory(data.audits || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading history."
      );
    } finally {
      setIsLoading(false);
    }
  };

 useEffect(() => {
  const loadHistory = async () => {
    await fetchHistory();
  };

  loadHistory();
 }, []);;

  // Delete one audit from MongoDB
  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this audit?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);
      setError("");

      const response = await fetch(`${API_URL}/api/audits/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to delete audit.");
      }

      setHistory((previousHistory) =>
        previousHistory.filter((item) => item._id !== id)
      );

      if (expandedId === id) {
        setExpandedId(null);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to delete audit."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // Clear all audits from MongoDB
  const handleClearHistory = async () => {
    if (history.length === 0) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete ALL audit history? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      setIsClearing(true);
      setError("");

      const response = await fetch(`${API_URL}/api/audits`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to clear audit history.");
      }

      setHistory([]);
      setExpandedId(null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to clear audit history."
      );
    } finally {
      setIsClearing(false);
    }
  };

  // Open detailed report using MongoDB ID
  const handleViewReport = (id: string) => {
    navigate(`/report/${id}`);
  };

  // Format date and time
  const formatDate = (date: string) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Unknown date";
    }

    return parsedDate.toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  // Get score color
  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-green-500";
    if (score >= 50) return "text-yellow-500";
    return "text-red-500";
  };

  // Format metric values
  const formatMetric = (
    value: number | null | undefined,
    unit: string,
    decimals = 0
  ) => {
    if (value === null || value === undefined) {
      return "N/A";
    }

    return `${value.toFixed(decimals)}${unit ? ` ${unit}` : ""}`;
  };

  // Get metric status
  const getMetricStatus = (
    value: number | null | undefined,
    good: number,
    needsImprovement: number
  ) => {
    if (value === null || value === undefined) {
      return "Not Available";
    }

    if (value <= good) return "Good";
    if (value <= needsImprovement) return "Needs Improvement";

    return "Poor";
  };

  // Toggle audit details
  const toggleDetails = (id: string) => {
    setExpandedId((currentId) => (currentId === id ? null : id));
  };

  const uniqueWebsites = new Set(
    history.map((item) => item.url)
  ).size;

  return (
    <div className="space-y-8">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-2xl font-bold">
            Audit History
          </h1>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            View and manage your previous website analyses.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">

          <button
            onClick={() => navigate("/analyzer")}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-medium text-white hover:bg-blue-700"
          >
            <Search size={17} />
            Analyze Website
          </button>

          <button
            onClick={fetchHistory}
            disabled={isLoading}
            className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-3 text-sm font-medium hover:bg-gray-100 disabled:opacity-50 dark:border-gray-700 dark:hover:bg-gray-800"
          >
            <RefreshCw
              size={17}
              className={isLoading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          {history.length > 0 && (
            <button
              onClick={handleClearHistory}
              disabled={isClearing}
              className="flex items-center gap-2 rounded-lg border border-red-300 px-4 py-3 text-sm font-medium text-red-500 hover:bg-red-50 disabled:opacity-50 dark:border-red-900 dark:hover:bg-red-950"
            >
              <Trash2 size={17} />
              {isClearing ? "Clearing..." : "Clear History"}
            </button>
          )}

        </div>

      </div>

      {/* Error Message */}
      {error && (
        <div className="rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-600 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
          {error}
        </div>
      )}

      {/* History Statistics */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

        <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-[#111827]">

          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Total Audits
            </p>

            <History size={22} className="text-blue-500" />
          </div>

          <h2 className="mt-3 text-3xl font-bold">
            {history.length}
          </h2>

        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-[#111827]">

          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Unique Websites
            </p>

            <Globe size={22} className="text-blue-500" />
          </div>

          <h2 className="mt-3 text-3xl font-bold">
            {uniqueWebsites}
          </h2>

        </div>

      </div>

      {/* Previous Analyses */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-[#111827]">

        <div className="border-b border-gray-200 p-5 dark:border-gray-800">

          <h2 className="text-lg font-semibold">
            Previous Analyses
          </h2>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Your saved website audit results and performance metrics.
          </p>

        </div>

        {isLoading ? (

          <div className="flex min-h-64 flex-col items-center justify-center p-8">
            <RefreshCw
              size={32}
              className="animate-spin text-blue-500"
            />

            <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
              Loading audit history from MongoDB...
            </p>
          </div>

        ) : history.length > 0 ? (

          <div className="overflow-x-auto">

            <table className="w-full min-w-275 text-left">

              <thead className="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-gray-800/50 dark:text-gray-400">

                <tr>
                  <th className="px-5 py-4">Website</th>
                  <th className="px-5 py-4">Performance</th>
                  <th className="px-5 py-4">Accessibility</th>
                  <th className="px-5 py-4">Best Practices</th>
                  <th className="px-5 py-4">SEO</th>
                  <th className="px-5 py-4">LCP</th>
                  <th className="px-5 py-4">CLS</th>
                  <th className="px-5 py-4">TBT</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>

              </thead>

              <tbody className="divide-y divide-gray-200 dark:divide-gray-800">

                {history.map((item) => (

                  <Fragment key={item._id}>

                    <tr className="hover:bg-gray-50 dark:hover:bg-gray-800/40">

                      <td className="px-5 py-4">

                        <div className="flex items-center gap-3">

                          <Globe
                            size={19}
                            className="shrink-0 text-blue-500"
                          />

                          <div>
                            <p className="max-w-50 truncate text-sm font-medium">
                              {item.url}
                            </p>

                            <p className="mt-1 text-xs text-gray-500">
                              {item.strategy}
                            </p>
                          </div>

                        </div>

                      </td>

                      <td className={`px-5 py-4 text-sm font-semibold ${getScoreColor(item.scores.performance)}`}>
                        {item.scores.performance}/100
                      </td>

                      <td className={`px-5 py-4 text-sm font-semibold ${getScoreColor(item.scores.accessibility)}`}>
                        {item.scores.accessibility}/100
                      </td>

                      <td className={`px-5 py-4 text-sm font-semibold ${getScoreColor(item.scores.bestPractices)}`}>
                        {item.scores.bestPractices}/100
                      </td>

                      <td className={`px-5 py-4 text-sm font-semibold ${getScoreColor(item.scores.seo)}`}>
                        {item.scores.seo}/100
                      </td>

                      <td className="px-5 py-4 text-sm">
                        {formatMetric(item.metrics?.lcp, "ms")}
                      </td>

                      <td className="px-5 py-4 text-sm">
                        {formatMetric(item.metrics?.cls, "", 3)}
                      </td>

                      <td className="px-5 py-4 text-sm">
                        {formatMetric(item.metrics?.tbt, "ms")}
                      </td>

                      <td className="px-5 py-4 text-xs text-gray-500 dark:text-gray-400">
                        {formatDate(item.analyzedAt)}
                      </td>

                      <td className="px-5 py-4">

                        <div className="flex flex-col items-start gap-3">

                          <button
                            onClick={() => handleViewReport(item._id)}
                            className="flex items-center gap-1.5 whitespace-nowrap text-sm font-medium text-blue-500 hover:text-blue-700"
                          >
                            <FileText size={16} />
                            View Report
                          </button>

                          <button
                            title="View details"
                            onClick={() => toggleDetails(item._id)}
                            className="flex items-center gap-1 text-sm font-medium text-gray-500 hover:text-gray-700 dark:text-gray-400"
                          >
                            {expandedId === item._id ? (
                              <>
                                Hide Details
                                <ChevronUp size={16} />
                              </>
                            ) : (
                              <>
                                View Details
                                <ChevronDown size={16} />
                              </>
                            )}
                          </button>

                          <button
                            title="Delete analysis"
                            disabled={deletingId === item._id}
                            onClick={() => handleDelete(item._id)}
                            className="flex items-center gap-1 text-sm text-red-500 hover:text-red-700 disabled:opacity-50"
                          >
                            <Trash2 size={16} />
                            {deletingId === item._id ? "Deleting..." : "Delete"}
                          </button>

                        </div>

                      </td>

                    </tr>

                    {/* Expanded Metrics */}
                    {expandedId === item._id && (

                      <tr>
                        <td
                          colSpan={10}
                          className="bg-gray-50 px-5 py-5 dark:bg-gray-800/30"
                        >

                          <div className="mb-4 flex items-center gap-2">
                            <Activity size={19} className="text-blue-500" />

                            <h3 className="font-semibold">
                              Detailed Performance Metrics
                            </h3>
                          </div>

                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

                            {[
                              {
                                name: "LCP",
                                label: "Largest Contentful Paint",
                                value: formatMetric(item.metrics?.lcp, "ms"),
                                status: getMetricStatus(item.metrics?.lcp, 2500, 4000),
                              },
                              {
                                name: "CLS",
                                label: "Cumulative Layout Shift",
                                value: formatMetric(item.metrics?.cls, "", 3),
                                status: getMetricStatus(item.metrics?.cls, 0.1, 0.25),
                              },
                              {
                                name: "INP",
                                label: "Interaction to Next Paint",
                                value: formatMetric(item.metrics?.inp, "ms"),
                                status: getMetricStatus(item.metrics?.inp, 200, 500),
                              },
                              {
                                name: "TBT",
                                label: "Total Blocking Time",
                                value: formatMetric(item.metrics?.tbt, "ms"),
                                status: getMetricStatus(item.metrics?.tbt, 200, 600),
                              },
                              {
                                name: "FCP",
                                label: "First Contentful Paint",
                                value: formatMetric(item.metrics?.fcp, "ms"),
                                status: getMetricStatus(item.metrics?.fcp, 1800, 3000),
                              },
                              {
                                name: "Speed Index",
                                label: "Visual Loading Speed",
                                value: formatMetric(item.metrics?.speedIndex, "ms"),
                                status: getMetricStatus(item.metrics?.speedIndex, 3400, 5800),
                              },
                            ].map((metric) => (

                              <div
                                key={metric.name}
                                className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-[#111827]"
                              >

                                <p className="text-sm font-semibold">
                                  {metric.name}
                                </p>

                                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                  {metric.label}
                                </p>

                                <p className="mt-3 text-xl font-bold">
                                  {metric.value}
                                </p>

                                <p className={`mt-2 text-xs font-medium ${
                                  metric.status === "Good"
                                    ? "text-green-500"
                                    : metric.status === "Needs Improvement"
                                      ? "text-yellow-500"
                                      : metric.status === "Poor"
                                        ? "text-red-500"
                                        : "text-gray-500"
                                }`}>
                                  {metric.status}
                                </p>

                              </div>

                            ))}

                          </div>

                        </td>
                      </tr>

                    )}

                  </Fragment>

                ))}

              </tbody>

            </table>

          </div>

        ) : (

          <div className="flex min-h-64 flex-col items-center justify-center p-8 text-center">

            <History
              size={42}
              className="mb-4 text-gray-400"
            />

            <h3 className="text-lg font-semibold">
              No Audit History Found
            </h3>

            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Analyze your first website to see its results here.
            </p>

            <button
              onClick={() => navigate("/analyzer")}
              className="mt-5 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              Analyze Website
            </button>

          </div>

        )}

      </div>

    </div>
  );
}

export default AuditHistory;
