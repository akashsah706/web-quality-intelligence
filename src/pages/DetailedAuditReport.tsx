
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  Globe,
  Calendar,
  Smartphone,
  Monitor,
  Gauge,
  Accessibility,
  ShieldCheck,
  Search,
  Activity,
  Clock,
  Zap,
  Layers,
  AlertTriangle,
  CheckCircle2,
  Lightbulb,
  Printer,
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

interface Recommendation {
  title: string;
  description: string;
  category: string;
  type: "warning" | "success" | "info";
}

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function DetailedAuditReport() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [report, setReport] = useState<AuditItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch report from MongoDB
  useEffect(() => {
    if (!id) return;

    const controller = new AbortController();

    const fetchReport = async () => {
      try {
        const response = await fetch(
          `${API_URL}/api/audits/${id}`,
          {
            signal: controller.signal,
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success || !data.audit) {
          throw new Error(
            data.message || "Unable to load audit report."
          );
        }

        if (!controller.signal.aborted) {
          setReport(data.audit);
          setError("");
        }
      } catch (err) {
        if (controller.signal.aborted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading the report."
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    void fetchReport();

    return () => {
      controller.abort();
    };
  }, [id]);

  // Format date
  const formatDate = (date: string) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Unknown date";
    }

    return parsedDate.toLocaleString("en-IN", {
      dateStyle: "long",
      timeStyle: "short",
    });
  };

  // Score status
  const getScoreStatus = (score: number) => {
    if (score >= 90) return "Good";
    if (score >= 50) return "Needs Improvement";
    return "Poor";
  };

  // Score color
  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-green-500";
    if (score >= 50) return "text-yellow-500";
    return "text-red-500";
  };

  // Metric status
  const getMetricStatus = (
    value: number | null | undefined,
    good: number,
    average: number
  ) => {
    if (value === null || value === undefined) {
      return "Not Available";
    }

    if (value <= good) return "Good";
    if (value <= average) return "Needs Improvement";

    return "Poor";
  };

  // Metric status color
  const getMetricColor = (status: string) => {
    if (status === "Good") return "text-green-500";
    if (status === "Needs Improvement") return "text-yellow-500";
    if (status === "Poor") return "text-red-500";

    return "text-gray-500";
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

    if (decimals > 0) {
      return value.toFixed(decimals);
    }

    return `${Math.round(value)}${unit ? ` ${unit}` : ""}`;
  };

  // Generate recommendations
  const getRecommendations = (
    item: AuditItem
  ): Recommendation[] => {
    const recommendations: Recommendation[] = [];

    const scoreChecks = [
      {
        title: "Performance",
        score: item.scores.performance,
        advice:
          "Optimize images, reduce JavaScript and improve loading speed.",
      },
      {
        title: "Accessibility",
        score: item.scores.accessibility,
        advice:
          "Improve color contrast, image alt text and keyboard navigation.",
      },
      {
        title: "SEO",
        score: item.scores.seo,
        advice:
          "Improve meta descriptions, page titles and search engine optimization.",
      },
      {
        title: "Best Practices",
        score: item.scores.bestPractices,
        advice:
          "Review Lighthouse best-practice audits and resolve reported issues.",
      },
    ];

    scoreChecks.forEach((check) => {
      if (check.score < 90) {
        recommendations.push({
          title: `Improve ${check.title}`,
          description: check.advice,
          category: check.title,
          type: "warning",
        });
      } else {
        recommendations.push({
          title: `${check.title} is looking good`,
          description: `Your ${check.title.toLowerCase()} score is ${check.score}/100. Keep maintaining it.`,
          category: check.title,
          type: "success",
        });
      }
    });

    const metrics = item.metrics;

    if (metrics) {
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
        if (
          metric.value !== null &&
          metric.value !== undefined &&
          metric.value > metric.good
        ) {
          recommendations.push({
            title: `Improve ${metric.name}`,
            description: metric.advice,
            category: "Performance Metrics",
            type: "warning",
          });
        }
      });
    }

    return recommendations;
  };

  // Loading state
  if (isLoading && id) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <RefreshCw
          size={36}
          className="animate-spin text-blue-500"
        />

        <h2 className="mt-4 text-lg font-semibold">
          Loading Audit Report
        </h2>

        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          Fetching report from MongoDB...
        </p>
      </div>
    );
  }

  // Error state
  if (!id || error || !report) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <FileText size={50} className="mb-4 text-gray-400" />

        <h1 className="text-2xl font-bold">
          Report Not Found
        </h1>

        <p className="mt-2 max-w-md text-sm text-gray-500 dark:text-gray-400">
          {error ||
            (!id
              ? "Invalid audit report ID."
              : "This audit report may have been deleted or does not exist.")}
        </p>

        <button
          onClick={() => navigate("/history")}
          className="mt-6 flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-medium text-white hover:bg-blue-700"
        >
          <ArrowLeft size={17} />
          Back to Audit History
        </button>
      </div>
    );
  }

  // Score cards
  const scoreCards = [
    {
      title: "Performance",
      score: report.scores.performance,
      icon: Gauge,
    },
    {
      title: "Accessibility",
      score: report.scores.accessibility,
      icon: Accessibility,
    },
    {
      title: "Best Practices",
      score: report.scores.bestPractices,
      icon: ShieldCheck,
    },
    {
      title: "SEO",
      score: report.scores.seo,
      icon: Search,
    },
  ];

  // Metric cards
  const metricCards = [
    {
      name: "LCP",
      title: "Largest Contentful Paint",
      value: report.metrics?.lcp,
      unit: "ms",
      good: 2500,
      average: 4000,
      icon: Clock,
      description: "Measures how quickly the main content loads.",
    },
    {
      name: "CLS",
      title: "Cumulative Layout Shift",
      value: report.metrics?.cls,
      unit: "",
      good: 0.1,
      average: 0.25,
      icon: Layers,
      description: "Measures unexpected layout movement.",
    },
    {
      name: "INP",
      title: "Interaction to Next Paint",
      value: report.metrics?.inp,
      unit: "ms",
      good: 200,
      average: 500,
      icon: Zap,
      description: "Measures interaction responsiveness.",
    },
    {
      name: "TBT",
      title: "Total Blocking Time",
      value: report.metrics?.tbt,
      unit: "ms",
      good: 200,
      average: 600,
      icon: Activity,
      description: "Measures main thread blocking time.",
    },
    {
      name: "FCP",
      title: "First Contentful Paint",
      value: report.metrics?.fcp,
      unit: "ms",
      good: 1800,
      average: 3000,
      icon: Clock,
      description: "Measures when the first content appears.",
    },
    {
      name: "Speed Index",
      title: "Visual Loading Speed",
      value: report.metrics?.speedIndex,
      unit: "ms",
      good: 3400,
      average: 5800,
      icon: Gauge,
      description: "Measures how quickly page content is displayed.",
    },
  ];

  const recommendations = getRecommendations(report);

  return (
    <div className="space-y-8">
      {/* Report Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <button
          onClick={() => navigate("/history")}
          className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-blue-500"
        >
          <ArrowLeft size={18} />
          Back to Audit History
        </button>

        <button
          onClick={() => window.print()}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-medium text-white hover:bg-blue-700"
        >
          <Printer size={18} />
          Print / Save PDF
        </button>
      </div>

      {/* Report Title */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-[#111827]">
        <div className="flex items-center gap-3">
          <FileText size={27} className="text-blue-500" />

          <div>
            <h1 className="text-2xl font-bold">
              Detailed Audit Report
            </h1>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Complete website quality analysis.
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          <div className="flex items-center gap-3">
            <Globe size={19} className="text-blue-500" />

            <span className="break-all text-sm font-medium">
              {report.url}
            </span>
          </div>

          <div className="flex flex-wrap gap-5 text-sm text-gray-500 dark:text-gray-400">
            <div className="flex items-center gap-2">
              <Calendar size={17} />
              {formatDate(report.analyzedAt)}
            </div>

            <div className="flex items-center gap-2">
              {report.strategy === "mobile" ? (
                <Smartphone size={17} />
              ) : (
                <Monitor size={17} />
              )}

              <span className="capitalize">
                {report.strategy} Analysis
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Overall Scores */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold">
            Website Quality Scores
          </h2>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Overall Lighthouse quality scores out of 100.
          </p>
        </div>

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

                  <Icon size={22} className="text-blue-500" />
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <h3
                    className={`text-3xl font-bold ${getScoreColor(card.score)}`}
                  >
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
                      width: `${Math.min(100, Math.max(0, card.score))}%`,
                    }}
                  />
                </div>

                <p
                  className={`mt-3 text-xs font-medium ${getScoreColor(card.score)}`}
                >
                  {getScoreStatus(card.score)}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Performance Metrics */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold">
            Performance Metrics
          </h2>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Detailed Core Web Vitals and additional performance measurements.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {metricCards.map((metric) => {
            const Icon = metric.icon;

            const status = getMetricStatus(
              metric.value,
              metric.good,
              metric.average
            );

            return (
              <div
                key={metric.name}
                className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-[#111827]"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">
                      {metric.name}
                    </h3>

                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      {metric.title}
                    </p>
                  </div>

                  <Icon size={22} className="text-blue-500" />
                </div>

                <h4 className="mt-5 text-3xl font-bold">
                  {formatMetric(
                    metric.value,
                    metric.unit,
                    metric.name === "CLS" ? 3 : 0
                  )}
                </h4>

                <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                  {metric.description}
                </p>

                <p
                  className={`mt-4 text-sm font-semibold ${getMetricColor(status)}`}
                >
                  {status}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recommendations */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold">
            Intelligent Recommendations
          </h2>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Suggestions generated from your website scores and metrics.
          </p>
        </div>

        <div className="space-y-3">
          {recommendations.map((item, index) => {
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
                <div className={`mt-1 shrink-0 ${iconColor}`}>
                  <Icon size={22} />
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold">
                      {item.title}
                    </h3>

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
          })}
        </div>
      </section>

      {/* Security Information */}
      <section className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-[#111827]">
        <div className="flex items-center gap-3">
          <ShieldCheck size={23} className="text-blue-500" />

          <h2 className="text-lg font-semibold">
            Security Analysis
          </h2>
        </div>

        <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
          Google PageSpeed Insights does not provide a dedicated
          security score. HTTPS, SSL certificate and security
          header checks require a separate security audit.
        </p>
      </section>

      {/* Report Footer */}
      <div className="border-t border-gray-200 pt-5 text-center text-xs text-gray-500 dark:border-gray-800 print:mt-6">
        <p>
          Generated by WebIQ – Quality Intelligence Platform
        </p>

        <p className="mt-1">
          Website audit report
        </p>
      </div>
    </div>
  );
}

export default DetailedAuditReport;
