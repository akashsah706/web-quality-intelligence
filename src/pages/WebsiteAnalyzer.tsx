
import { useState, type FormEvent } from "react";

import {
  Globe,
  Search,
  Gauge,
  Accessibility,
  ShieldCheck,
  Loader2,
  Activity,
  Clock,
  Zap,
  Layers,
  AlertTriangle,
  CheckCircle2,
  Lightbulb,
} from "lucide-react";

// ========================================
// ANALYSIS RESULT INTERFACE
// ========================================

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

  metrics: {
    lcp: number | null;
    cls: number | null;
    inp: number | null;
    tbt: number | null;
    fcp: number | null;
    speedIndex: number | null;
  };
}

// ========================================
// MONGODB AUDIT RESPONSE INTERFACE
// ========================================

interface SavedAudit {
  _id: string;
  success: boolean;
  message: string;
  url: string;
  strategy: string;
  analyzedAt: string;
  scores: AnalysisResult["scores"];
  metrics: AnalysisResult["metrics"];
}

// ========================================
// RECOMMENDATION INTERFACE
// ========================================

interface Recommendation {
  title: string;
  description: string;
  category: string;
  type: "warning" | "success" | "info";
}

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// ========================================
// WEBSITE ANALYZER COMPONENT
// ========================================

function WebsiteAnalyzer() {
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [analysisResult, setAnalysisResult] =
    useState<AnalysisResult | null>(null);

  const [backendMessage, setBackendMessage] = useState("");
  const [backendError, setBackendError] = useState("");
  const [backendLoading, setBackendLoading] = useState(false);

  const [saveStatus, setSaveStatus] = useState<
    "idle" | "saving" | "saved" | "failed"
  >("idle");

  // ========================================
  // READ SAVED STRATEGY FROM SETTINGS
  // ========================================

  const getSavedStrategy = (): "mobile" | "desktop" => {
    return localStorage.getItem("webiq-default-strategy") === "desktop"
      ? "desktop"
      : "mobile";
  };

  // ========================================
  // TEST BACKEND CONNECTION
  // ========================================

  const testBackend = async () => {
    try {
      setBackendLoading(true);
      setBackendError("");
      setBackendMessage("");

      const response = await fetch(`${API_URL}/api/health`);
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Backend connection failed."
        );
      }

      setBackendMessage(
        `${data.message} Database: ${data.database}`
      );
    } catch (err) {
      console.error("Backend connection error:", err);

      setBackendError(
        "Backend server or database is not responding."
      );
    } finally {
      setBackendLoading(false);
    }
  };

  // ========================================
  // ANALYZE WEBSITE AND SAVE TO MONGODB
  // ========================================

  const handleAnalyze = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError("");
    setMessage("");
    setAnalysisResult(null);
    setSaveStatus("idle");

    if (!websiteUrl.trim()) {
      setError("Please enter a website URL.");
      return;
    }

    let parsedUrl: URL;

    try {
      const formattedUrl = /^https?:\/\//i.test(websiteUrl.trim())
        ? websiteUrl.trim()
        : `https://${websiteUrl.trim()}`;

      parsedUrl = new URL(formattedUrl);

      if (
        !["http:", "https:"].includes(parsedUrl.protocol) ||
        !parsedUrl.hostname.includes(".") ||
        !parsedUrl.hostname
      ) {
        throw new Error("Invalid URL");
      }
    } catch {
      setError("Please enter a valid website URL.");
      return;
    }

    try {
      setLoading(true);

      const savedStrategy = getSavedStrategy();

      // STEP 1: CALL PERFORMANCE ANALYSIS API

      const response = await fetch(`${API_URL}/api/analyze`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          url: parsedUrl.toString(),
          strategy: savedStrategy,
        }),
      });

      const data: AnalysisResult = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Website analysis failed."
        );
      }

      // STEP 2: DISPLAY ANALYSIS RESULT

      setAnalysisResult(data);

      // STEP 3: SAVE LATEST RESULT FOR DASHBOARD

      localStorage.setItem(
        "webiq-latest-analysis",
        JSON.stringify(data)
      );

      setMessage("Website analysis completed successfully!");

      // STEP 4: SAVE AUDIT TO MONGODB

      setSaveStatus("saving");

      try {
        const saveResponse = await fetch(`${API_URL}/api/audits`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...data,
            analyzedAt: new Date().toISOString(),
          }),
        });

        const saveData = await saveResponse.json();

        if (!saveResponse.ok || !saveData.success) {
          throw new Error(
            saveData.message || "Could not save audit report."
          );
        }

        const savedAudit: SavedAudit = saveData.audit;

        if (!savedAudit?._id) {
          throw new Error(
            "Audit saved response does not contain an audit ID."
          );
        }

        // STEP 5: STORE MONGODB AUDIT ID

        localStorage.setItem(
          "webiq-latest-audit-id",
          savedAudit._id
        );

        localStorage.setItem(
          "webiq-latest-analysis",
          JSON.stringify({
            ...data,
            _id: savedAudit._id,
            analyzedAt: savedAudit.analyzedAt,
          })
        );

        setSaveStatus("saved");

        setMessage(
          "Website analysis completed and audit saved successfully!"
        );

      } catch (saveError) {
        console.error("MongoDB save error:", saveError);

        setSaveStatus("failed");

        setError(
          saveError instanceof Error
            ? `Analysis completed, but saving failed: ${saveError.message}`
            : "Analysis completed, but the report could not be saved."
        );
      }

    } catch (err) {
      console.error("Website analysis error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  // ========================================
  // SCORE CARDS
  // ========================================

  const scoreCards = analysisResult
    ? [
        {
          title: "Performance",
          score: analysisResult.scores.performance,
          icon: Gauge,
        },
        {
          title: "Accessibility",
          score: analysisResult.scores.accessibility,
          icon: Accessibility,
        },
        {
          title: "Best Practices",
          score: analysisResult.scores.bestPractices,
          icon: ShieldCheck,
        },
        {
          title: "SEO",
          score: analysisResult.scores.seo,
          icon: Search,
        },
      ]
    : [];

  // ========================================
  // PERFORMANCE METRICS
  // ========================================

  const metricCards = analysisResult
    ? [
        {
          title: "Largest Contentful Paint",
          shortName: "LCP",
          value: analysisResult.metrics.lcp,
          unit: "ms",
          description: "Main content loading time",
          icon: Clock,
          good: 2500,
          average: 4000,
        },
        {
          title: "Cumulative Layout Shift",
          shortName: "CLS",
          value: analysisResult.metrics.cls,
          unit: "",
          description: "Visual layout stability",
          icon: Layers,
          good: 0.1,
          average: 0.25,
        },
        {
          title: "Interaction to Next Paint",
          shortName: "INP",
          value: analysisResult.metrics.inp,
          unit: "ms",
          description: "Interaction responsiveness",
          icon: Zap,
          good: 200,
          average: 500,
        },
        {
          title: "Total Blocking Time",
          shortName: "TBT",
          value: analysisResult.metrics.tbt,
          unit: "ms",
          description: "Main thread blocking time",
          icon: Activity,
          good: 200,
          average: 600,
        },
        {
          title: "First Contentful Paint",
          shortName: "FCP",
          value: analysisResult.metrics.fcp,
          unit: "ms",
          description: "First visible content loading",
          icon: Clock,
          good: 1800,
          average: 3000,
        },
        {
          title: "Speed Index",
          shortName: "Speed Index",
          value: analysisResult.metrics.speedIndex,
          unit: "ms",
          description: "Visual loading speed",
          icon: Gauge,
          good: 3400,
          average: 5800,
        },
      ]
    : [];

  // ========================================
  // GET METRIC STATUS
  // ========================================

  const getMetricStatus = (
    value: number | null,
    good: number,
    average: number
  ) => {
    if (value === null) {
      return {
        label: "Not Available",
        color: "text-gray-500",
        background: "bg-gray-100 dark:bg-gray-800",
      };
    }

    if (value <= good) {
      return {
        label: "Good",
        color: "text-green-600 dark:text-green-400",
        background: "bg-green-100 dark:bg-green-500/10",
      };
    }

    if (value <= average) {
      return {
        label: "Needs Improvement",
        color: "text-yellow-600 dark:text-yellow-400",
        background: "bg-yellow-100 dark:bg-yellow-500/10",
      };
    }

    return {
      label: "Poor",
      color: "text-red-600 dark:text-red-400",
      background: "bg-red-100 dark:bg-red-500/10",
    };
  };

  // ========================================
  // FORMAT METRIC VALUES
  // ========================================

  const formatMetricValue = (
    value: number | null,
    unit: string,
    shortName: string
  ) => {
    if (value === null) {
      return "N/A";
    }

    if (shortName === "CLS") {
      return value.toFixed(3);
    }

    return `${Math.round(value)} ${unit}`;
  };

  // ========================================
  // INTELLIGENT RECOMMENDATION ENGINE
  // ========================================

  const recommendations: Recommendation[] = [];

  if (analysisResult) {
    const { scores, metrics } = analysisResult;

    const scoreChecks = [
      {
        title: "Performance",
        score: scores.performance,
        advice:
          "Optimize images, reduce JavaScript and improve loading speed.",
      },
      {
        title: "Accessibility",
        score: scores.accessibility,
        advice:
          "Improve color contrast, image alt text and keyboard navigation.",
      },
      {
        title: "SEO",
        score: scores.seo,
        advice:
          "Improve meta descriptions, page titles and search engine optimization.",
      },
      {
        title: "Best Practices",
        score: scores.bestPractices,
        advice:
          "Review Lighthouse best-practice audits and resolve reported issues.",
      },
    ];

    scoreChecks.forEach((item) => {
      if (item.score < 90) {
        recommendations.push({
          title: `Improve ${item.title}`,
          description: item.advice,
          category: item.title,
          type: "warning",
        });
      } else {
        recommendations.push({
          title: `${item.title} is looking good`,
          description: `Your ${item.title.toLowerCase()} score is ${item.score}/100. Keep maintaining it.`,
          category: item.title,
          type: "success",
        });
      }
    });

    const metricChecks = [
      {
        name: "LCP",
        value: metrics.lcp,
        good: 2500,
        advice:
          "Optimize large images, server response time and resource loading.",
      },
      {
        name: "CLS",
        value: metrics.cls,
        good: 0.1,
        advice:
          "Add image dimensions and reserve space for dynamic content.",
      },
      {
        name: "INP",
        value: metrics.inp,
        good: 200,
        advice:
          "Reduce JavaScript execution and optimize event handlers.",
      },
      {
        name: "TBT",
        value: metrics.tbt,
        good: 200,
        advice:
          "Reduce long JavaScript tasks and split large bundles.",
      },
      {
        name: "FCP",
        value: metrics.fcp,
        good: 1800,
        advice:
          "Optimize critical CSS, fonts and server response time.",
      },
      {
        name: "Speed Index",
        value: metrics.speedIndex,
        good: 3400,
        advice:
          "Optimize above-the-fold content and loading resources.",
      },
    ];

    metricChecks.forEach((metric) => {
      if (metric.value !== null && metric.value > metric.good) {
        recommendations.push({
          title: `Improve ${metric.name}`,
          description: metric.advice,
          category: "Performance Metrics",
          type: "warning",
        });
      }
    });
  }

  // ========================================
  // REUSABLE METRIC CARD
  // ========================================

  const renderMetricCard = (
    metric: (typeof metricCards)[number]
  ) => {
    const Icon = metric.icon;

    const status = getMetricStatus(
      metric.value,
      metric.good,
      metric.average
    );

    return (
      <div
        key={metric.shortName}
        className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-[#111827]"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold">
              {metric.shortName}
            </p>

            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              {metric.title}
            </p>
          </div>

          <Icon size={22} className="text-blue-500" />
        </div>

        <h3 className="mt-5 text-3xl font-bold">
          {formatMetricValue(
            metric.value,
            metric.unit,
            metric.shortName
          )}
        </h3>

        <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
          {metric.description}
        </p>

        <span
          className={`mt-4 inline-flex rounded-full px-3 py-1 text-xs font-medium ${status.color} ${status.background}`}
        >
          {status.label}
        </span>
      </div>
    );
  };

  // ========================================
  // UI
  // ========================================

  return (
    <div className="space-y-8">

      {/* PAGE HEADER */}

      <div>
        <h1 className="text-2xl font-bold">
          Website Analyzer
        </h1>

        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Analyze your website performance, accessibility and SEO.
        </p>
      </div>

      {/* BACKEND CONNECTION */}

      <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-[#111827]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-semibold">
              Backend Connection
            </h2>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Check whether your backend server and database are running.
            </p>
          </div>

          <button
            onClick={testBackend}
            type="button"
            disabled={backendLoading}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {backendLoading && (
              <Loader2 size={16} className="animate-spin" />
            )}

            {backendLoading
              ? "Testing..."
              : "Test Connection"}
          </button>
        </div>

        {backendMessage && (
          <p className="mt-4 text-sm text-green-500">
            ✓ {backendMessage}
          </p>
        )}

        {backendError && (
          <p className="mt-4 text-sm text-red-500">
            {backendError}
          </p>
        )}
      </div>

      {/* WEBSITE URL FORM */}

      <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-[#111827]">
        <h2 className="text-lg font-semibold">
          Enter Website URL
        </h2>

        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          Current analysis strategy:{" "}
          <span className="font-semibold capitalize text-blue-600 dark:text-blue-400">
            {getSavedStrategy()}
          </span>
          {" "}— Change this preference from Settings.
        </p>

        <form
          onSubmit={handleAnalyze}
          className="mt-5 space-y-4"
        >
          <div>
            <label
              htmlFor="websiteUrl"
              className="mb-2 block text-sm font-medium"
            >
              Website URL
            </label>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="flex flex-1 items-center gap-3 rounded-lg border border-gray-300 px-4 dark:border-gray-700">
                <Globe
                  size={19}
                  className="shrink-0 text-gray-400"
                />

                <input
                  id="websiteUrl"
                  type="text"
                  value={websiteUrl}
                  onChange={(event) =>
                    setWebsiteUrl(event.target.value)
                  }
                  placeholder="https://example.com"
                  className="w-full bg-transparent py-3 text-sm outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2
                      size={17}
                      className="animate-spin"
                    />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Search size={17} />
                    Analyze Website
                  </>
                )}
              </button>
            </div>
          </div>

          {error && (
            <p className="text-sm text-red-500">
              {error}
            </p>
          )}

          {message && (
            <p className="text-sm text-green-500">
              ✓ {message}
            </p>
          )}

          {saveStatus === "saving" && (
            <p className="flex items-center gap-2 text-sm text-blue-500">
              <Loader2 size={16} className="animate-spin" />
              Saving audit report to MongoDB...
            </p>
          )}

          {saveStatus === "saved" && (
            <p className="flex items-center gap-2 text-sm text-green-500">
              <CheckCircle2 size={16} />
              Report successfully saved to MongoDB.
            </p>
          )}

          {saveStatus === "failed" && (
            <p className="flex items-center gap-2 text-sm text-red-500">
              <AlertTriangle size={16} />
              MongoDB save failed. Please try again.
            </p>
          )}
        </form>
      </div>

      {/* ANALYSIS RESULTS */}

      {analysisResult && (
        <div className="space-y-8">

          {/* RESULT HEADER */}

          <div>
            <h2 className="text-xl font-bold">
              Analysis Results
            </h2>

            <p className="mt-1 break-all text-sm text-gray-500 dark:text-gray-400">
              {analysisResult.url}
            </p>

            <p className="mt-1 text-xs text-gray-400">
              Strategy: {analysisResult.strategy}
            </p>
          </div>

          {/* SCORE CARDS */}

          <section className="space-y-4">
            <h3 className="text-lg font-semibold">
              Website Quality Scores
            </h3>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {scoreCards.map((card) => {
                const Icon = card.icon;

                return (
                  <div
                    key={card.title}
                    className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-[#111827]"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {card.title}
                      </p>

                      <Icon
                        size={21}
                        className="text-blue-500"
                      />
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <h3 className="text-3xl font-bold">
                        {card.score}
                      </h3>

                      <span className="text-sm text-gray-400">
                        /100
                      </span>
                    </div>

                    <div className="mt-4 h-2 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                      <div
                        className={`h-full rounded-full ${
                          card.score >= 90
                            ? "bg-green-500"
                            : card.score >= 50
                              ? "bg-yellow-500"
                              : "bg-red-500"
                        }`}
                        style={{
                          width: `${card.score}%`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* CORE WEB VITALS */}

          <section className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold">
                Core Web Vitals
              </h3>

              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Key metrics that measure loading, visual stability and responsiveness.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {metricCards
                .filter((metric) =>
                  ["LCP", "CLS", "INP"].includes(metric.shortName)
                )
                .map(renderMetricCard)}
            </div>
          </section>

          {/* ADDITIONAL PERFORMANCE METRICS */}

          <section className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold">
                Additional Performance Metrics
              </h3>

              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                More measurements from Lighthouse analysis.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {metricCards
                .filter((metric) =>
                  ["TBT", "FCP", "Speed Index"].includes(
                    metric.shortName
                  )
                )
                .map(renderMetricCard)}
            </div>
          </section>

          {/* INTELLIGENT RECOMMENDATIONS */}

          <section className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold">
                Intelligent Recommendations
              </h3>

              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Suggestions based on your website analysis.
              </p>
            </div>

            <div className="space-y-3">
              {recommendations.length > 0 ? (
                recommendations.map((item, index) => {
                  let Icon = Lightbulb;
                  let iconColor = "text-blue-500";

                  if (item.type === "warning") {
                    Icon = AlertTriangle;
                    iconColor = "text-yellow-500";
                  } else if (item.type === "success") {
                    Icon = CheckCircle2;
                    iconColor = "text-green-500";
                  }

                  return (
                    <div
                      key={`${item.title}-${index}`}
                      className="flex gap-4 rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-[#111827]"
                    >
                      <div
                        className={`mt-1 shrink-0 ${iconColor}`}
                      >
                        <Icon size={22} />
                      </div>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="font-semibold">
                            {item.title}
                          </h4>

                          <span className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                            {item.category}
                          </span>
                        </div>

                        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-[#111827]">
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    No recommendations available.
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* SECURITY INFORMATION */}

          <section className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-[#111827]">
            <div className="flex items-center gap-3">
              <ShieldCheck
                size={23}
                className="text-blue-500"
              />

              <h2 className="text-lg font-semibold">
                Security Analysis
              </h2>
            </div>

            <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
              Security checks such as HTTPS, SSL certificate
              and security headers are available through the
              separate Security Analyzer API. Google PageSpeed
              Insights does not provide a dedicated security score.
            </p>
          </section>

        </div>
      )}
    </div>
  );
}

export default WebsiteAnalyzer;
