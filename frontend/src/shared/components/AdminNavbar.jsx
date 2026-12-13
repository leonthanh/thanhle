import React, { useEffect, useLayoutEffect, useMemo, useState, useRef } from "react";
import { createPortal, flushSync } from "react-dom";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiPath, authFetch, hostPath, logoutAuthSession, getStoredUser } from "../utils/api";
import { preloadAdminItems, preloadAdminRoute } from "../utils/adminRoutePreloaders";
import { hasResolvedSubmissionFeedback } from "../utils/cambridgeFeedback";
import { canManageCategory } from "../utils/permissions";
import { fetchAdminSubmissionJson } from "../utils/adminSubmissionRequests";
import { useDisplaySettings } from "../contexts/DisplaySettingsContext";
import "./AdminNavbar.css";

const COMPACT_NAVBAR_BREAKPOINT = 900;
const PROGRESS_REPORT_OPTIONS = [
  {
    id: "general",
    label: "Star Edu",
    to: "/admin/progress-reports?report=general",
  },
  {
    id: "ielts",
    label: "IELTS",
    to: "/admin/progress-reports?report=ielts",
  },
];

const NavIcon = ({ name }) => {
  const sharedProps = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.9,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": "true",
    focusable: "false",
  };

  switch (name) {
    case "tests":
      return (
        <svg {...sharedProps}>
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
          <path d="M8 7h8" />
          <path d="M8 11h8" />
        </svg>
      );
    case "cambridge":
      return (
        <svg {...sharedProps}>
          <path d="m2 10 10-5 10 5-10 5-10-5Z" />
          <path d="M6 12v4c0 1.5 2.7 3 6 3s6-1.5 6-3v-4" />
          <path d="M22 10v6" />
        </svg>
      );
    case "review":
      return (
        <svg {...sharedProps}>
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4Z" />
        </svg>
      );
    case "admin":
      return (
        <svg {...sharedProps}>
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.7 1.7 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06A1.7 1.7 0 0 0 15 19.4a1.7 1.7 0 0 0-1 .6 1.7 1.7 0 0 0-.4 1.05V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-.4-1.05 1.7 1.7 0 0 0-1-.6 1.7 1.7 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-.6-1 1.7 1.7 0 0 0-1.05-.4H3a2 2 0 1 1 0-4h.09a1.7 1.7 0 0 0 1.05-.4 1.7 1.7 0 0 0 .6-1 1.7 1.7 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-.6 1.7 1.7 0 0 0 .4-1.05V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 .4 1.05 1.7 1.7 0 0 0 1 .6 1.7 1.7 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9" />
        </svg>
      );
    case "notifications":
      return (
        <svg {...sharedProps}>
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <path d="M10.3 21a2 2 0 0 0 3.4 0" />
        </svg>
      );
    case "chevron-down":
      return (
        <svg {...sharedProps}>
          <path d="m6 9 6 6 6-6" />
        </svg>
      );
    case "close":
      return (
        <svg {...sharedProps}>
          <path d="M18 6 6 18" />
          <path d="m6 6 12 12" />
        </svg>
      );
    case "logout":
      return (
        <svg {...sharedProps}>
          <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
          <path d="m10 17 5-5-5-5" />
          <path d="M15 12H3" />
        </svg>
      );
    case "user":
      return (
        <svg {...sharedProps}>
          <path d="M20 21a8 8 0 0 0-16 0" />
          <circle cx="12" cy="8" r="4" />
        </svg>
      );
    case "permissions":
      return (
        <svg {...sharedProps}>
          <path d="M12 3 4 7v5c0 5 3.4 8.5 8 9 4.6-.5 8-4 8-9V7l-8-4Z" />
          <path d="m9.5 12 1.8 1.8 3.7-3.7" />
        </svg>
      );
    case "users":
      return (
        <svg {...sharedProps}>
          <path d="M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2" />
          <circle cx="9.5" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case "writing":
      return (
        <svg {...sharedProps}>
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4Z" />
        </svg>
      );
    case "reading":
      return (
        <svg {...sharedProps}>
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
          <path d="M8 7h8" />
          <path d="M8 11h8" />
        </svg>
      );
    case "listening":
      return (
        <svg {...sharedProps}>
          <path d="M14 9a5 5 0 0 1 0 6" />
          <path d="M17.5 6.5a9 9 0 0 1 0 11" />
          <path d="M3 10h4l5-4v12l-5-4H3z" />
        </svg>
      );
    case "create":
      return (
        <svg {...sharedProps}>
          <path d="M12 5v14" />
          <path d="M5 12h14" />
        </svg>
      );
    case "submissions":
      return (
        <svg {...sharedProps}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16l4-3h10a2 2 0 0 0 2-2V8z" />
          <path d="M14 2v6h6" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    case "analytics":
      return (
        <svg {...sharedProps}>
          <path d="M3 3v18h18" />
          <path d="M7 14v-3" />
          <path d="M12 14V7" />
          <path d="M17 14V5" />
        </svg>
      );
    case "management":
      return (
        <svg {...sharedProps}>
          <path d="M3 3v18h18" />
          <path d="m7 14 3-3 3 2 4-5" />
        </svg>
      );
    case "inbox":
      return (
        <svg {...sharedProps}>
          <path d="M4 5h16v12H4z" />
          <path d="M4 13h4l2 3h4l2-3h4" />
        </svg>
      );
    case "phone":
      return (
        <svg {...sharedProps}>
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.9.33 1.78.61 2.63a2 2 0 0 1-.45 2.11L8 9.73a16 16 0 0 0 6.27 6.27l1.27-1.27a2 2 0 0 1 2.11-.45c.85.28 1.73.49 2.63.61A2 2 0 0 1 22 16.92Z" />
        </svg>
      );
    default:
      return null;
  }
};

const flattenAdminSections = (sections = []) =>
  sections.flatMap((section) => [
    ...(section.items || []),
    ...((section.groups || []).flatMap((group) => group.items || [])),
  ]);

const resolveAdminUserDisplayName = (user) => {
  const rawName = String(user?.name || user?.username || user?.fullName || "").trim();
  if (rawName) return rawName;
  return user?.role === "admin" ? "Admin" : "Teacher";
};

const buildAdminLinkItem = (key, to, label, visible = true, iconName = null) =>
  visible ? { key, to, label, iconName } : null;

const buildAdminDisabledItem = (key, label, visible = true, iconName = null) =>
  visible ? { key, label, disabled: true, iconName } : null;

const getSubmissionStatus = (submission) => {
  const explicitStatus = String(submission?.status || "").trim().toLowerCase();

  if (explicitStatus === "reviewed" || explicitStatus === "done") {
    return "done";
  }

  if (
    hasResolvedSubmissionFeedback(submission) ||
    String(submission?.feedbackBy || "").trim()
  ) {
    return "done";
  }

  return "pending";
};

const isPendingSubmission = (submission) =>
  getSubmissionStatus(submission) === "pending";

const isSubmissionAssignedToUser = (submission, user) => {
  if (user?.role === "admin") return true;
  if (user?.role !== "teacher") return false;

  const userId = String(user.id ?? user.userId ?? "").trim();
  const teacherId = String(
    submission?.teacherId ??
      submission?.teacher?.id ??
      submission?.test?.teacherId ??
      submission?.Test?.teacherId ??
      submission?.WritingTest?.teacherId ??
      submission?.writing_test?.teacherId ??
      ""
  ).trim();
  if (userId && teacherId) return userId === teacherId;

  const userName = String(user.name || user.username || user.fullName || "")
    .trim()
    .toLowerCase();
  const teacherName = String(
    submission?.teacherName ||
      submission?.teacher?.name ||
      submission?.test?.teacherName ||
      submission?.Test?.teacherName ||
      submission?.WritingTest?.teacherName ||
      submission?.writing_test?.teacherName ||
      ""
  )
    .trim()
    .toLowerCase();

  return Boolean(userName && teacherName && userName === teacherName);
};

const getStudentName = (submission) =>
  submission?.studentName ||
  submission?.userName ||
  submission?.user?.name ||
  submission?.User?.name ||
  "N/A";

const getStudentPhone = (submission) =>
  submission?.studentPhone ||
  submission?.userPhone ||
  submission?.user?.phone ||
  submission?.User?.phone ||
  "N/A";

const getWritingCategoryLabel = (submission) => {
  const testType = String(
    submission?.writing_test?.testType ||
      submission?.WritingTest?.testType ||
      submission?.testType ||
      ""
  )
    .trim()
    .toLowerCase();

  return testType.includes("pet-writing") ? "PET Writing" : "Writing";
};

const buildPendingNotification = (submission, category, route) => ({
  key: `${category}-${submission.id}`,
  id: submission.id,
  category,
  route,
  studentName: getStudentName(submission),
  phone: getStudentPhone(submission),
  submittedAt: submission?.submittedAt || submission?.createdAt || null,
});

const NOTIFICATION_SEEN_STORAGE_PREFIX = "adminNavbarSeenNotifications";

const NOTIFICATION_FILTERS = Object.freeze({
  unseen: "unseen",
  all: "all",
});

const getNotificationTimestamp = (value) => {
  const parsedTime = new Date(value || 0).getTime();
  return Number.isFinite(parsedTime) ? parsedTime : 0;
};

const formatNotificationTimeAgo = (value) => {
  const timestamp = getNotificationTimestamp(value);
  if (!timestamp) return "Unknown time";

  const diffSeconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSeconds < 60) return "Just now";

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;

  return new Date(timestamp).toLocaleDateString();
};

const formatNotificationDateTime = (value) => {
  const timestamp = getNotificationTimestamp(value);
  return timestamp ? new Date(timestamp).toLocaleString() : "Unknown time";
};

const buildNotificationSeenStorageKey = (user) => {
  const identity =
    user?.id ||
    user?.userId ||
    user?.username ||
    user?.email ||
    user?.name ||
    "anonymous";

  return `${NOTIFICATION_SEEN_STORAGE_PREFIX}:${String(identity)
    .trim()
    .toLowerCase()}`;
};

const AdminNavbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(() => getStoredUser());
  const [examLevels, setExamLevels] = useState([]);
  const [taReminderSendingId, setTaReminderSendingId] = useState(null);
  const [taReminderError, setTaReminderError] = useState("");
  const [canViewTaAssessmentResults, setCanViewTaAssessmentResults] = useState(
    () => getStoredUser()?.role === "admin"
  );

  const [pendingNotifications, setPendingNotifications] = useState([]);
  const [notificationDropdownVisible, setNotificationDropdownVisible] =
    useState(false);
  const [notificationFilter, setNotificationFilter] = useState(
    NOTIFICATION_FILTERS.unseen
  );
  const [seenNotificationKeysById, setSeenNotificationKeysById] = useState({});
  const [expandedNotificationGroups, setExpandedNotificationGroups] = useState({});
  const [adminDropdownVisible, setAdminDropdownVisible] = useState(false);
  const [progressReportsDropdownVisible, setProgressReportsDropdownVisible] =
    useState(false);
  const [isCompactMenu, setIsCompactMenu] = useState(
    typeof window !== "undefined" ? window.innerWidth <= COMPACT_NAVBAR_BREAKPOINT : false
  );
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [mobileDrawerTab, setMobileDrawerTab] = useState("tests");
  const [mobileTestPlatform, setMobileTestPlatform] = useState("all");
  const [mobileCambridgeSection, setMobileCambridgeSection] = useState("ket");
  const [mobileCambridgeGroup, setMobileCambridgeGroup] = useState("flyers");
  const [mobileSubmissionSection, setMobileSubmissionSection] =
    useState("create");
  const [mobileGeneralSection, setMobileGeneralSection] = useState("create");
  const [mobileGatewaySection, setMobileGatewaySection] = useState("create");
  const [mobilePrepareSection, setMobilePrepareSection] = useState("create");
  const [desktopDrawerMode, setDesktopDrawerMode] = useState(null);
  const [desktopTestPlatform, setDesktopTestPlatform] = useState("all");
  const [desktopCambridgeSection, setDesktopCambridgeSection] = useState("ket");
  const [desktopCambridgeGroup, setDesktopCambridgeGroup] = useState("flyers");
  const [desktopSubmissionSection, setDesktopSubmissionSection] =
    useState("create");
  const [desktopGeneralSection, setDesktopGeneralSection] = useState("create");
  const [desktopGatewaySection, setDesktopGatewaySection] = useState("create");
  const [desktopPrepareSection, setDesktopPrepareSection] = useState("create");
  const [desktopNavbarHeight, setDesktopNavbarHeight] = useState(0);
  const notificationDropdownRef = useRef(null);
  const adminDropdownRef = useRef(null);
  const progressReportsDropdownRef = useRef(null);
  const progressReportsDropdownToggleRef = useRef(null);
  const navRef = useRef(null);
  const userDisplayName = resolveAdminUserDisplayName(user);
  const canManageWriting = canManageCategory(user, "writing");
  const canManageReading = canManageCategory(user, "reading");
  const canManageListening = canManageCategory(user, "listening");
  const { displayLabels } = useDisplaySettings();
  const generalDisplayName = String(displayLabels?.generalDisplayName || "General").trim() || "General";
  const notificationSeenStorageKey = useMemo(
    () => buildNotificationSeenStorageKey(user),
    [user]
  );

  useEffect(() => {
    const syncUser = () => setUser(getStoredUser());

    window.addEventListener("storage", syncUser);
    window.addEventListener("auth:changed", syncUser);

    return () => {
      window.removeEventListener("storage", syncUser);
      window.removeEventListener("auth:changed", syncUser);
    };
  }, []);

  useEffect(() => {
    let mounted = true;

    if (user?.role === "admin") {
      setCanViewTaAssessmentResults(true);
      return () => {
        mounted = false;
      };
    }

    setCanViewTaAssessmentResults(false);
    if (user?.role !== "teacher") {
      return () => {
        mounted = false;
      };
    }

    authFetch(apiPath("ta-assessments/report-access"))
      .then(async (response) => {
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(payload?.message || "Could not check TA assessment report access.");
        }
        if (mounted) setCanViewTaAssessmentResults(payload?.allowed === true);
      })
      .catch((error) => {
        console.error("Failed to check TA assessment report access:", error);
        if (mounted) setCanViewTaAssessmentResults(false);
      });

    return () => {
      mounted = false;
    };
  }, [user?.id, user?.role]);

  useEffect(() => {
    let mounted = true;
    authFetch(apiPath("exam-levels"))
      .then(async (response) => {
        const payload = await response.json().catch(() => []);
        if (!response.ok) throw new Error("Could not load exam-level navigation.");
        if (mounted) setExamLevels(Array.isArray(payload) ? payload : []);
      })
      .catch((error) => {
        console.error("Failed to load exam-level navigation:", error);
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    const readJsonOrThrow = fetchAdminSubmissionJson;

    const fetchPendingNotifications = async () => {
      const taAssessmentsRequest = canViewTaAssessmentResults
        ? authFetch(apiPath("ta-assessments/admin-notifications")).then(
            async (response) => {
              const payload = await response.json().catch(() => ({}));
              if (!response.ok) {
                throw new Error(
                  payload?.message || "Could not load TA assessment notifications."
                );
              }
              return payload;
            }
          )
        : Promise.resolve({ notifications: [] });
      const [
        writingResult,
        readingResult,
        listeningResult,
        orangeResult,
        gatewayResult,
        taAssessmentResult,
      ] =
        await Promise.allSettled([
          readJsonOrThrow("writing/list"),
          readJsonOrThrow("reading-submissions/admin/list"),
          readJsonOrThrow("listening-submissions/admin/list"),
          readJsonOrThrow("cambridge/submissions?page=1&limit=100&platform=orange"),
          readJsonOrThrow("gateway/submissions?page=1&limit=100"),
          taAssessmentsRequest,
        ]);

      if (writingResult.status === "rejected") {
        console.error("Failed to load writing notifications:", writingResult.reason);
      }
      if (readingResult.status === "rejected") {
        console.error("Failed to load reading notifications:", readingResult.reason);
      }
      if (listeningResult.status === "rejected") {
        console.error("Failed to load listening notifications:", listeningResult.reason);
      }
      if (orangeResult.status === "rejected") {
        console.error("Failed to load Orange notifications:", orangeResult.reason);
      }
      if (gatewayResult.status === "rejected") {
        console.error("Failed to load Gateway notifications:", gatewayResult.reason);
      }
      if (taAssessmentResult.status === "rejected") {
        console.error(
          "Failed to load TA assessment notifications:",
          taAssessmentResult.reason
        );
      }

      const writingSubmissions =
        writingResult.status === "fulfilled" && Array.isArray(writingResult.value)
          ? writingResult.value
          : [];
      const readingSubmissions =
        readingResult.status === "fulfilled" && Array.isArray(readingResult.value)
          ? readingResult.value
          : [];
      const listeningSubmissions =
        listeningResult.status === "fulfilled" && Array.isArray(listeningResult.value)
          ? listeningResult.value
          : [];
      const getSubmissions = (result) => {
        const payload = result.status === "fulfilled" ? result.value : null;
        return Array.isArray(payload?.submissions)
          ? payload.submissions
          : Array.isArray(payload)
          ? payload
          : [];
      };
      const orangeSubmissions = getSubmissions(orangeResult);
      const gatewaySubmissions = getSubmissions(gatewayResult);
      const taAssessmentAttempts =
        taAssessmentResult.status === "fulfilled" &&
        Array.isArray(taAssessmentResult.value?.notifications)
          ? taAssessmentResult.value.notifications
          : [];

      const nextNotifications = [
        ...writingSubmissions
          .filter(isPendingSubmission)
          .filter((submission) => isSubmissionAssignedToUser(submission, user))
          .map((submission) =>
            buildPendingNotification(
              submission,
              getWritingCategoryLabel(submission),
              `/review/${submission.id}`
            )
          ),
        ...readingSubmissions
          .filter(isPendingSubmission)
          .filter((submission) => isSubmissionAssignedToUser(submission, user))
          .map((submission) =>
            buildPendingNotification(
              submission,
              "Reading",
              `/admin/reading-submissions?submissionId=${submission.id}&action=feedback`
            )
          ),
        ...listeningSubmissions
          .filter(isPendingSubmission)
          .filter((submission) => isSubmissionAssignedToUser(submission, user))
          .map((submission) =>
            buildPendingNotification(
              submission,
              "Listening",
              `/admin/listening-submissions?submissionId=${submission.id}&action=feedback`
            )
          ),
        ...orangeSubmissions
          .filter(isPendingSubmission)
          .filter((submission) => isSubmissionAssignedToUser(submission, user))
          .map((submission) =>
            buildPendingNotification(
              submission,
              "Orange",
              `/admin/cambridge-submissions?submissionId=${submission.id}&action=review`
            )
          ),
        ...gatewaySubmissions
          .filter(isPendingSubmission)
          .filter((submission) => isSubmissionAssignedToUser(submission, user))
          .map((submission) =>
            buildPendingNotification(
              submission,
              "Gateway",
              `/admin/gateway-submissions?submissionId=${submission.id}&action=review`
            )
          ),
        ...taAssessmentAttempts.map((attempt) => ({
          key: `ta-assessment-${attempt.id}`,
          id: attempt.id,
          category: "TA assessment",
          route: `/admin/ta-assessment-results/${attempt.id}`,
          studentName: attempt.studentName || "Trợ giảng",
          phone: attempt.studentPhone || "—",
          submittedAt: attempt.submittedAt,
          isTaAssessment: true,
          attemptNumber: attempt.attemptNumber,
          score: attempt.score,
          totalQuestions: attempt.totalQuestions,
          passed: attempt.passed,
          managerReminderAt: attempt.managerReminderAt,
        })),
      ].sort((left, right) => {
        const leftTime = new Date(left.submittedAt || 0).getTime();
        const rightTime = new Date(right.submittedAt || 0).getTime();
        return rightTime - leftTime;
      });

      if (isMounted) setPendingNotifications(nextNotifications);
    };

    fetchPendingNotifications();
    const interval = setInterval(fetchPendingNotifications, 30000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [user, canViewTaAssessmentResults]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        notificationDropdownRef.current &&
        !notificationDropdownRef.current.contains(event.target)
      ) {
        setNotificationDropdownVisible(false);
      }
      if (
        adminDropdownRef.current &&
        !adminDropdownRef.current.contains(event.target)
      ) {
        setAdminDropdownVisible(false);
      }
      if (
        progressReportsDropdownRef.current &&
        !progressReportsDropdownRef.current.contains(event.target)
      ) {
        setProgressReportsDropdownVisible(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const rawSeenState = window.localStorage.getItem(notificationSeenStorageKey);
      if (!rawSeenState) {
        setSeenNotificationKeysById({});
        return;
      }

      const parsedSeenState = JSON.parse(rawSeenState);
      setSeenNotificationKeysById(
        parsedSeenState && typeof parsedSeenState === "object"
          ? parsedSeenState
          : {}
      );
    } catch {
      setSeenNotificationKeysById({});
    }
  }, [notificationSeenStorageKey]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      window.localStorage.setItem(
        notificationSeenStorageKey,
        JSON.stringify(seenNotificationKeysById)
      );
    } catch {
      // Ignore storage write errors (private mode / quota exceeded).
    }
  }, [notificationSeenStorageKey, seenNotificationKeysById]);

  useEffect(() => {
    setSeenNotificationKeysById((previousState) => {
      if (!previousState || typeof previousState !== "object") {
        return {};
      }

      const nextState = {};
      pendingNotifications.forEach((item) => {
        if (previousState[item.key]) {
          nextState[item.key] = true;
        }
      });

      const previousKeys = Object.keys(previousState);
      const nextKeys = Object.keys(nextState);
      if (
        previousKeys.length === nextKeys.length &&
        nextKeys.every((key) => previousState[key])
      ) {
        return previousState;
      }

      return nextState;
    });
  }, [pendingNotifications]);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    const handleResize = () => {
      const compact = window.innerWidth <= COMPACT_NAVBAR_BREAKPOINT;
      setIsCompactMenu(compact);
      if (!compact) {
        setMobileDrawerOpen(false);
      } else {
        setDesktopDrawerMode(null);
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return undefined;

    const originalOverflow = document.body.style.overflow;
    if ((isCompactMenu && mobileDrawerOpen) || (!isCompactMenu && desktopDrawerMode)) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = originalOverflow || "";
    }

    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isCompactMenu, mobileDrawerOpen, desktopDrawerMode]);

  useLayoutEffect(() => {
    if (typeof window === "undefined") return undefined;

    if (isCompactMenu) {
      setDesktopNavbarHeight(0);
      return undefined;
    }

    const node = navRef.current;
    if (!node) return undefined;

    const updateHeight = () => {
      setDesktopNavbarHeight(Math.ceil(node.getBoundingClientRect().height));
    };

    updateHeight();

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => updateHeight())
        : null;

    resizeObserver?.observe(node);
    window.addEventListener("resize", updateHeight);

    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener("resize", updateHeight);
    };
  }, [isCompactMenu]);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    if (
      !mobileDrawerOpen &&
      !desktopDrawerMode &&
      !progressReportsDropdownVisible
    ) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key !== "Escape") return;
      if (progressReportsDropdownVisible) {
        progressReportsDropdownToggleRef.current?.focus();
      }
      setMobileDrawerOpen(false);
      setAdminDropdownVisible(false);
      setDesktopDrawerMode(null);
      setProgressReportsDropdownVisible(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileDrawerOpen, desktopDrawerMode, progressReportsDropdownVisible]);

  useEffect(() => {
    setDesktopDrawerMode(null);
    setAdminDropdownVisible(false);
    setProgressReportsDropdownVisible(false);
  }, [location.pathname, location.search]);

  const handleLogout = async () => {
    setDesktopDrawerMode(null);
    setMobileDrawerOpen(false);
    await logoutAuthSession();
    navigate('/login');
  };

  const closeDesktopMenus = () => {
    setNotificationDropdownVisible(false);
    setAdminDropdownVisible(false);
    setProgressReportsDropdownVisible(false);
    setDesktopDrawerMode(null);
  };

  const getPreferredTestPlatformKey = () => {
    const pathname = String(location?.pathname || "").toLowerCase();
    const platform = pathname === "/select-test"
      ? new URLSearchParams(location?.search || "").get("platform")
      : null;

    if (pathname.includes("prepare") || platform === "prepare") return "prepare";
    if (pathname.includes("gateway") || platform === "gateway") return "gateway";
    if (pathname.includes("cambridge") || pathname.includes("pet-writing") || platform === "orange") {
      return "orange";
    }
    if (
      pathname.includes("general") ||
      pathname.includes("create-general") ||
      platform === "general"
    ) return "general";
    if (pathname === "/select-test" || pathname.startsWith("/exam-levels/")) return "all";
    return "ix";
  };

  const getPreferredMobileDrawerTab = () => {
    const pathname = String(location?.pathname || "").toLowerCase();

    if (pathname.startsWith("/games")) return "games";
    if (pathname.startsWith("/review")) return "submissions";
    if (pathname.startsWith("/admin/progress-reports") || pathname.startsWith("/admin/display-settings")) {
      return "reports";
    }
    if (
      pathname.startsWith("/profile") ||
      pathname.startsWith("/admin/users") ||
      pathname.startsWith("/admin/teacher-permissions") ||
      pathname.startsWith("/admin/runtime-sync-metrics") ||
      pathname.startsWith("/admin/shadowing")
    ) return "account";
    return "tests";
  };

  const getPreferredDesktopSubmissionSection = () => {
    const pathname = String(location?.pathname || "").toLowerCase();
    return pathname.includes("submissions") ? "submissions" : "create";
  };

  const getPreferredDesktopCambridgeState = () => {
    const pathname = String(location?.pathname || "").toLowerCase();

    if (pathname.includes("/admin/cambridge-submissions")) {
      return { section: "management", group: "flyers" };
    }

    if (pathname.includes("/admin/create-ket")) {
      return { section: "ket", group: "flyers" };
    }

    if (pathname.includes("pet-writing") || pathname.includes("/admin/create-pet")) {
      return { section: "pet", group: "flyers" };
    }

    if (pathname.includes("/admin/create-movers")) {
      return { section: "yle", group: "movers" };
    }

    if (pathname.includes("/admin/create/flyers")) {
      return { section: "yle", group: "flyers" };
    }

    if (pathname.includes("/admin/create/starters")) {
      return { section: "yle", group: "starters" };
    }

    return { section: "ket", group: "flyers" };
  };

  const getPreferredDesktopGeneralSection = () => {
    const pathname = String(location?.pathname || "").toLowerCase();

    if (pathname.includes("/admin/general-submissions")) {
      return "submissions";
    }

    return "create";
  };

  const getPreferredDesktopGatewaySection = () => {
    const pathname = String(location?.pathname || "").toLowerCase();

    if (pathname.includes("/admin/gateway-submissions")) {
      return "submissions";
    }
    if (pathname === "/select-test") {
      const platform = new URLSearchParams(location?.search || "").get("platform");
      if (platform === "gateway") return "browse";
    }

    return "create";
  };

  const getPreferredDesktopPrepareSection = () => {
    const pathname = String(location?.pathname || "").toLowerCase();

    if (pathname.includes("/prepare/submissions") || pathname.includes("/exam-levels/prepare/submissions")) {
      return "submissions";
    }
    if (pathname === "/select-test") {
      const platform = new URLSearchParams(location?.search || "").get("platform");
      if (platform === "prepare") return "browse";
    }

    return "create";
  };

  const closeDesktopDrawer = () => setDesktopDrawerMode(null);

  const closeMobileDrawer = () => {
    setMobileDrawerOpen(false);
  };
  const openMobileDrawer = () => {
    closeDesktopMenus();
    const preferredTab = getPreferredMobileDrawerTab();
    setMobileDrawerTab(preferredTab);
    const preferredTestPlatform = getPreferredTestPlatformKey();
    setMobileTestPlatform(preferredTestPlatform);
    if (preferredTestPlatform === "gateway") {
      setMobileGatewaySection(getPreferredDesktopGatewaySection());
    }
    if (preferredTestPlatform === "prepare") {
      setMobilePrepareSection(getPreferredDesktopPrepareSection());
    }
    if (preferredTestPlatform === "general") {
      setMobileGeneralSection(getPreferredDesktopGeneralSection());
    }
    if (preferredTestPlatform === "orange") {
      const preferredCambridgeState = getPreferredDesktopCambridgeState();
      setMobileCambridgeSection(preferredCambridgeState.section);
      setMobileCambridgeGroup(preferredCambridgeState.group);
    }
    if (preferredTestPlatform === "ix") {
      setMobileSubmissionSection(getPreferredDesktopSubmissionSection());
    }
    setMobileDrawerOpen(true);
  };
  const toggleMobileDrawer = () => {
    if (mobileDrawerOpen) {
      closeMobileDrawer();
    } else {
      openMobileDrawer();
    }
  };

  const closeAdminMenu = () => setAdminDropdownVisible(false);
  const markNotificationAsSeen = (notificationKey) => {
    if (!notificationKey) return;

    setSeenNotificationKeysById((previousState) => {
      if (previousState[notificationKey]) return previousState;
      return {
        ...previousState,
        [notificationKey]: true,
      };
    });
  };

  const markAllNotificationsAsSeen = () => {
    setSeenNotificationKeysById((previousState) => {
      let hasUpdates = false;
      const nextState = { ...previousState };

      pendingNotifications.forEach((item) => {
        if (!nextState[item.key]) {
          nextState[item.key] = true;
          hasUpdates = true;
        }
      });

      return hasUpdates ? nextState : previousState;
    });
  };

  const handleTaAssessmentReminder = async (item) => {
    if (!item?.id) return;
    setTaReminderSendingId(item.id);
    setTaReminderError("");
    try {
      const response = await authFetch(
        apiPath(`ta-assessments/attempts/${item.id}/reminder`),
        { method: "POST" }
      );
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(payload?.message || "Không thể gửi lời nhắc cho trợ giảng.");
      }

      setPendingNotifications((previous) =>
        previous.map((notification) =>
          notification.key === item.key
            ? { ...notification, managerReminderAt: payload.reminderAt }
            : notification
        )
      );
    } catch (reminderError) {
      console.error("Failed to send TA handbook reminder:", reminderError);
      setTaReminderError(
        reminderError.message || "Không thể gửi lời nhắc cho trợ giảng."
      );
    } finally {
      setTaReminderSendingId(null);
    }
  };

  const toggleNotificationGroup = (groupKey) => {
    if (!groupKey) return;

    setExpandedNotificationGroups((previousState) => ({
      ...previousState,
      [groupKey]: !previousState[groupKey],
    }));
  };

  const handleOpenReviewFromNotifications = () => {
    setNotificationDropdownVisible(false);
    setMobileDrawerOpen(false);
    setDesktopDrawerMode(null);
    navigate("/review");
  };

  const openDesktopDrawer = (mode) => {
    closeDesktopMenus();

    if (mode === "orange") {
      const preferredCambridgeState = getPreferredDesktopCambridgeState();
      setDesktopCambridgeSection(preferredCambridgeState.section);
      setDesktopCambridgeGroup(preferredCambridgeState.group);
    }

    if (mode === "ix") {
      setDesktopSubmissionSection(getPreferredDesktopSubmissionSection());
    }

    if (mode === "general") {
      setDesktopGeneralSection(getPreferredDesktopGeneralSection());
    }

    if (mode === "gateway") {
      setDesktopGatewaySection(getPreferredDesktopGatewaySection());
    }

    if (mode === "prepare") {
      setDesktopPrepareSection(getPreferredDesktopPrepareSection());
    }
    if (mode === "tests") {
      const preferredPlatform = getPreferredTestPlatformKey();
      setDesktopTestPlatform(preferredPlatform);
      if (preferredPlatform === "ix") {
        setDesktopSubmissionSection(getPreferredDesktopSubmissionSection());
      } else if (preferredPlatform === "orange") {
        const preferredCambridgeState = getPreferredDesktopCambridgeState();
        setDesktopCambridgeSection(preferredCambridgeState.section);
        setDesktopCambridgeGroup(preferredCambridgeState.group);
      } else if (preferredPlatform === "general") {
        setDesktopGeneralSection(getPreferredDesktopGeneralSection());
      } else if (preferredPlatform === "gateway") {
        setDesktopGatewaySection(getPreferredDesktopGatewaySection());
      } else if (preferredPlatform === "prepare") {
        setDesktopPrepareSection(getPreferredDesktopPrepareSection());
      }
    }

    setDesktopDrawerMode(mode);
  };
  const toggleDesktopDrawer = (mode) => {
    if (desktopDrawerMode === mode) {
      closeDesktopDrawer();
      return;
    }

    openDesktopDrawer(mode);
  };
  const handlePendingNotificationClick = (item) => {
    markNotificationAsSeen(item?.key);
    setNotificationDropdownVisible(false);
    setMobileDrawerOpen(false);
    setDesktopDrawerMode(null);
    navigate(item.route);
  };

  const cambridgeSections = useMemo(
    () =>
      [
        {
          key: "ket",
          label: "KET",
          title: "KET (A2 Key)",
          iconName: "tests",
          items: [
            buildAdminLinkItem(
              "ket-listening",
              "/admin/create-ket-listening",
              "KET Listening",
              canManageListening,
              "listening"
            ),
            buildAdminLinkItem(
              "ket-reading",
              "/admin/create-ket-reading",
              "KET Reading",
              canManageReading,
              "reading"
            ),
          ].filter(Boolean),
        },
        {
          key: "pet",
          label: "PET",
          title: "PET (B1 Preliminary)",
          iconName: "tests",
          items: [
            buildAdminLinkItem(
              "pet-listening",
              "/admin/create-pet-listening",
              "PET Listening",
              canManageListening,
              "listening"
            ),
            buildAdminLinkItem(
              "pet-reading",
              "/admin/create-pet-reading",
              "PET Reading",
              canManageReading,
              "reading"
            ),
            buildAdminLinkItem(
              "pet-writing",
              "/admin/create-pet-writing",
              "PET Writing",
              true,
              "writing"
            ),
          ].filter(Boolean),
        },
        {
          key: "yle",
          label: "YLE",
          title: "Young Learners",
          iconName: "tests",
          groups: [
            {
              key: "flyers",
              label: "Flyers",
              title: "Flyers (A2)",
              items: [
                buildAdminDisabledItem(
                  "flyers-listening",
                  "Listening (coming soon)",
                  true,
                  "listening"
                ),
                buildAdminLinkItem(
                  "flyers-reading",
                  "/admin/create/flyers",
                  "Reading & Writing",
                  canManageReading,
                  "reading"
                ),
              ].filter(Boolean),
            },
            {
              key: "movers",
              label: "Movers",
              title: "Movers (A1)",
              items: [
                buildAdminLinkItem(
                  "movers-listening",
                  "/admin/create-movers-listening",
                  "Movers Listening",
                  canManageListening,
                  "listening"
                ),
                buildAdminLinkItem(
                  "movers-reading",
                  "/admin/create/movers",
                  "Reading & Writing",
                  canManageReading,
                  "reading"
                ),
              ].filter(Boolean),
            },
            {
              key: "starters",
              label: "Starters",
              title: "Starters (Pre-A1)",
              items: [
                buildAdminDisabledItem(
                  "starters-listening",
                  "Listening (coming soon)",
                  true,
                  "listening"
                ),
                buildAdminLinkItem(
                  "starters-reading",
                  "/admin/create/starters",
                  "Reading & Writing",
                  canManageReading,
                  "reading"
                ),
              ].filter(Boolean),
            },
          ].filter((group) => group.items.some((item) => !item.disabled)),
        },
        {
          key: "browse",
          label: "Test Library",
          title: "Orange test library",
          iconName: "tests",
          items: [
            buildAdminLinkItem(
              "orange-ket-library",
              "/select-test?platform=orange&type=ket&tab=reading",
              "KET tests",
              true,
              "tests"
            ),
            buildAdminLinkItem(
              "orange-pet-library",
              "/select-test?platform=orange&type=pet&tab=reading",
              "PET tests",
              true,
              "tests"
            ),
            buildAdminLinkItem(
              "orange-flyers-library",
              "/select-test?platform=orange&type=flyers&tab=reading",
              "Flyers tests",
              true,
              "tests"
            ),
            buildAdminLinkItem(
              "orange-movers-library",
              "/select-test?platform=orange&type=movers&tab=reading",
              "Movers tests",
              true,
              "tests"
            ),
            buildAdminLinkItem(
              "orange-starters-library",
              "/select-test?platform=orange&type=starters&tab=reading",
              "Starters tests",
              true,
              "tests"
            ),
          ],
        },
        {
          key: "management",
          label: "Management",
          title: "Management",
          iconName: "management",
          items: [
            buildAdminLinkItem(
              "cambridge-submissions",
              "/admin/cambridge-submissions",
              "View submissions",
              true,
              "submissions"
            ),
          ].filter(Boolean),
        },
      ].filter(
        (section) =>
          (section.items && section.items.length > 0) ||
          (section.groups && section.groups.length > 0)
      ),
    [canManageListening, canManageReading]
  );

  const ieltsSections = useMemo(
    () =>
      [
        {
          key: "create",
          label: "Create",
          title: "Create",
          iconName: "create",
          items: [
            buildAdminLinkItem(
              "create-writing",
              "/admin/create-writing",
              "Writing",
              canManageWriting,
              "writing"
            ),
            buildAdminLinkItem(
              "create-reading",
              "/admin/create-reading",
              "Reading",
              canManageReading,
              "reading"
            ),
            buildAdminLinkItem(
              "create-listening",
              "/admin/create-listening",
              "Listening",
              canManageListening,
              "listening"
            ),
          ].filter(Boolean),
        },
        {
          key: "browse",
          label: "Test Library",
          title: "IX test library",
          iconName: "tests",
          items: [
            buildAdminLinkItem(
              "ix-writing-library",
              "/select-test?platform=ix&tab=writing",
              "Writing tests",
              true,
              "tests"
            ),
            buildAdminLinkItem(
              "ix-reading-library",
              "/select-test?platform=ix&tab=reading",
              "Reading tests",
              true,
              "tests"
            ),
            buildAdminLinkItem(
              "ix-listening-library",
              "/select-test?platform=ix&tab=listening",
              "Listening tests",
              true,
              "tests"
            ),
          ],
        },
        {
          key: "submissions",
          label: "Submissions",
          title: "Submissions",
          iconName: "submissions",
          items: [
            buildAdminLinkItem(
              "writing-submissions",
              "/admin/writing-submissions",
              "Writing",
              true,
              "writing"
            ),
            buildAdminLinkItem(
              "reading-submissions",
              "/admin/reading-submissions",
              "Reading",
              true,
              "reading"
            ),
            buildAdminLinkItem(
              "listening-submissions",
              "/admin/listening-submissions",
              "Listening",
              true,
              "listening"
            ),
          ].filter(Boolean),
        },
      ].filter((section) => section.items.length > 0),
    [canManageListening, canManageReading, canManageWriting]
  );

  const generalSections = useMemo(
    () =>
      [
        {
          key: "create",
          label: "Create",
          title: "Create",
          iconName: "create",
          items: [
            buildAdminLinkItem(
              "create-general-reading",
              "/admin/create-general-reading",
              "Reading & Writing",
              canManageReading,
              "reading"
            ),
            buildAdminLinkItem(
              "create-general-listening",
              "/admin/create-general-listening",
              "Listening",
              canManageListening,
              "listening"
            ),
          ].filter(Boolean),
        },
        {
          key: "browse",
          label: "Test Library",
          title: "General test library",
          iconName: "tests",
          items: [
            buildAdminLinkItem(
              "general-reading-library",
              "/select-test?platform=general&type=general&tab=reading",
              "Reading & Writing tests",
              true,
              "tests"
            ),
            buildAdminLinkItem(
              "general-listening-library",
              "/select-test?platform=general&type=general&tab=listening",
              "Listening tests",
              true,
              "tests"
            ),
          ],
        },
        {
          key: "submissions",
          label: "Submissions",
          title: "Submissions",
          iconName: "submissions",
          items: [
            buildAdminLinkItem(
              "general-submissions",
              "/admin/general-submissions",
              "View submissions",
              true,
              "submissions"
            ),
          ].filter(Boolean),
        },
      ].filter((section) => section.items.length > 0),
    [canManageListening, canManageReading]
  );

  const gatewaySections = useMemo(
    () => [
      {
        key: "create",
        label: "Create",
        title: "Create Gateway tests",
        iconName: "create",
        items: [
          buildAdminLinkItem(
            "create-gateway-reading-writing",
            "/admin/create-gateway/reading-writing",
            "Reading-Writing",
            canManageReading,
            "reading"
          ),
          buildAdminLinkItem(
            "create-gateway-listening",
            "/admin/create-gateway/listening",
            "Listening",
            canManageListening,
            "listening"
          ),
        ].filter(Boolean),
      },
      {
        key: "browse",
        label: "Test Library",
        title: "Gateway test library",
        iconName: "tests",
        items: [
          buildAdminLinkItem(
            "gateway-test-library",
            "/select-test?platform=gateway&tab=reading-writing",
            "Browse Gateway tests",
            true,
            "tests"
          ),
        ],
      },
      {
        key: "submissions",
        label: "Submissions",
        title: "Gateway submissions",
        iconName: "submissions",
        items: [
          buildAdminLinkItem(
            "gateway-submissions",
            "/admin/gateway-submissions",
            "View submissions",
            true,
            "submissions"
          ),
        ],
      },
    ],
    [canManageListening, canManageReading]
  );

  const prepareSections = useMemo(
    () => [
      {
        key: "create",
        label: "Create",
        title: "Create Prepare tests",
        iconName: "create",
        items: [
          buildAdminLinkItem(
            "create-prepare-reading-writing",
            "/admin/prepare/reading-writing/new",
            "Reading & Writing",
            canManageReading,
            "reading"
          ),
          buildAdminLinkItem(
            "create-prepare-listening",
            "/admin/prepare/listening/new",
            "Listening",
            canManageListening,
            "listening"
          ),
        ].filter(Boolean),
      },
      {
        key: "browse",
        label: "Test Library",
        title: "Prepare test library",
        iconName: "tests",
        items: [
          buildAdminLinkItem(
            "prepare-reading-writing-library",
            "/select-test?platform=prepare&tab=reading-writing",
            "Reading & Writing tests",
            true,
            "tests"
          ),
          buildAdminLinkItem(
            "prepare-listening-library",
            "/select-test?platform=prepare&tab=listening",
            "Listening tests",
            true,
            "tests"
          ),
        ],
      },
      {
        key: "submissions",
        label: "Submissions",
        title: "Prepare submissions",
        iconName: "submissions",
        items: [
          buildAdminLinkItem(
            "prepare-submissions",
            "/prepare/submissions",
            "View submissions",
            true,
            "submissions"
          ),
        ],
      },
    ].filter((section) => section.items.length > 0),
    [canManageListening, canManageReading]
  );

  const adminItems = useMemo(
    () =>
      [
        buildAdminLinkItem(
          "runtime-sync-metrics",
          "/admin/runtime-sync-metrics",
          "Runtime Sync Metrics",
          true,
          "management"
        ),
        buildAdminLinkItem(
          "teacher-permissions",
          "/admin/teacher-permissions",
          "Teacher Permissions",
          true,
          "permissions"
        ),
        buildAdminLinkItem("users", "/admin/users", "User Management", true, "users"),
        buildAdminLinkItem("shadowing", "/admin/shadowing", "Shadowing", true, "tests"),
      ].filter(Boolean),
    []
  );

  useEffect(() => {
    if (!mobileDrawerOpen || typeof window === "undefined") return undefined;

    const warmupTimerId = window.setTimeout(() => {
      preloadAdminRoute("/admin/create-writing");
      preloadAdminRoute("/admin/create-reading");
      preloadAdminRoute("/admin/create-listening");
      preloadAdminRoute("/admin/create-pet-listening");
      preloadAdminRoute("/admin/create-pet-reading");
      preloadAdminRoute("/admin/create-pet-writing");
    }, 120);

    const timerId = window.setTimeout(() => {
      if (mobileDrawerTab === "tests") {
        if (mobileTestPlatform === "ix") {
          preloadAdminItems(flattenAdminSections(ieltsSections));
        } else if (mobileTestPlatform === "orange") {
          preloadAdminItems(flattenAdminSections(cambridgeSections));
          preloadAdminRoute("/admin/cambridge-submissions");
        } else if (mobileTestPlatform === "general") {
          preloadAdminItems(flattenAdminSections(generalSections));
          preloadAdminRoute("/admin/general-submissions");
        } else if (mobileTestPlatform === "gateway") {
          preloadAdminItems(flattenAdminSections(gatewaySections));
          preloadAdminRoute("/admin/gateway-submissions");
        } else if (mobileTestPlatform === "prepare") {
          preloadAdminItems(flattenAdminSections(prepareSections));
        } else {
          preloadAdminRoute("/select-test");
          examLevels.forEach((level) => {
            preloadAdminRoute(`/exam-levels/${encodeURIComponent(level.code)}`);
          });
        }
        return;
      }

      if (mobileDrawerTab === "submissions") {
        preloadAdminRoute("/review");
        preloadAdminRoute("/admin/writing-submissions");
        preloadAdminRoute("/admin/reading-submissions");
        preloadAdminRoute("/admin/listening-submissions");
        preloadAdminRoute("/admin/cambridge-submissions");
        return;
      }

      if (mobileDrawerTab === "reports") {
        preloadAdminRoute("/admin/display-settings");
        preloadAdminRoute("/admin/progress-reports");
        preloadAdminRoute("/admin/progress-reports?report=ielts");
        return;
      }

      if (mobileDrawerTab === "account") {
        preloadAdminRoute("/profile");
        if (user?.role === "admin") preloadAdminItems(adminItems);
        return;
      }

      preloadAdminRoute("/select-test");
    }, 0);

    return () => {
      window.clearTimeout(timerId);
      window.clearTimeout(warmupTimerId);
    };
  }, [
    mobileDrawerOpen,
    mobileDrawerTab,
    mobileTestPlatform,
    adminItems,
    generalSections,
    gatewaySections,
    prepareSections,
    cambridgeSections,
    ieltsSections,
    examLevels,
    user?.role,
  ]);

  useEffect(() => {
    if (isCompactMenu || !desktopDrawerMode || typeof window === "undefined") {
      return undefined;
    }

    const timerId = window.setTimeout(() => {
      if (desktopDrawerMode === "tests") {
        if (desktopTestPlatform === "ix") {
          preloadAdminItems(flattenAdminSections(ieltsSections));
        } else if (desktopTestPlatform === "orange") {
          preloadAdminItems(flattenAdminSections(cambridgeSections));
          preloadAdminRoute("/admin/cambridge-submissions");
        } else if (desktopTestPlatform === "general") {
          preloadAdminItems(flattenAdminSections(generalSections));
          preloadAdminRoute("/admin/general-submissions");
        } else if (desktopTestPlatform === "gateway") {
          preloadAdminItems(flattenAdminSections(gatewaySections));
          preloadAdminRoute("/admin/gateway-submissions");
        } else if (desktopTestPlatform === "prepare") {
          preloadAdminItems(flattenAdminSections(prepareSections));
        } else {
          preloadAdminRoute("/select-test");
          examLevels.forEach((level) => {
            preloadAdminRoute(`/exam-levels/${encodeURIComponent(level.code)}`);
          });
        }
        return;
      }

      if (desktopDrawerMode === "ix") {
        preloadAdminItems(flattenAdminSections(ieltsSections));
        return;
      }

      if (desktopDrawerMode === "orange") {
        preloadAdminItems(flattenAdminSections(cambridgeSections));
        preloadAdminRoute("/admin/cambridge-submissions");
        return;
      }

      if (desktopDrawerMode === "general") {
        preloadAdminItems(flattenAdminSections(generalSections));
        preloadAdminRoute("/admin/general-submissions");
        return;
      }

      if (desktopDrawerMode === "prepare") {
        preloadAdminItems(flattenAdminSections(prepareSections));
      }
    }, 0);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [
    isCompactMenu,
    desktopDrawerMode,
    desktopTestPlatform,
    generalSections,
    gatewaySections,
    prepareSections,
    cambridgeSections,
    ieltsSections,
    examLevels,
  ]);

  const activeCambridgeSection =
    cambridgeSections.find((section) => section.key === mobileCambridgeSection) ||
    cambridgeSections[0] ||
    null;

  const activeCambridgeGroup =
    activeCambridgeSection?.groups?.find(
      (group) => group.key === mobileCambridgeGroup
    ) || activeCambridgeSection?.groups?.[0] || null;

  const activeSubmissionSection =
    ieltsSections.find((section) => section.key === mobileSubmissionSection) ||
    ieltsSections[0] ||
    null;
  const activeGeneralSection =
    generalSections.find((section) => section.key === mobileGeneralSection) ||
    generalSections[0] ||
    null;
  const activeGatewaySection =
    gatewaySections.find((section) => section.key === mobileGatewaySection) ||
    gatewaySections[0] ||
    null;
  const activePrepareSection =
    prepareSections.find((section) => section.key === mobilePrepareSection) ||
    prepareSections[0] ||
    null;
  const desktopDrawerVisible = Boolean(desktopDrawerMode);
  const activeDesktopCambridgeSection =
    cambridgeSections.find((section) => section.key === desktopCambridgeSection) ||
    cambridgeSections[0] ||
    null;
  const activeDesktopCambridgeGroup =
    activeDesktopCambridgeSection?.groups?.find(
      (group) => group.key === desktopCambridgeGroup
    ) || activeDesktopCambridgeSection?.groups?.[0] || null;
  const activeDesktopSubmissionSection =
    ieltsSections.find((section) => section.key === desktopSubmissionSection) ||
    ieltsSections[0] ||
    null;
  const activeDesktopGeneralSection =
    generalSections.find((section) => section.key === desktopGeneralSection) ||
    generalSections[0] ||
    null;
  const activeDesktopGatewaySection =
    gatewaySections.find((section) => section.key === desktopGatewaySection) ||
    gatewaySections[0] ||
    null;
  const activeDesktopPrepareSection =
    prepareSections.find((section) => section.key === desktopPrepareSection) ||
    prepareSections[0] ||
    null;

  const notificationsWithSeenState = useMemo(
    () =>
      pendingNotifications.map((item) => ({
        ...item,
        isSeen: Boolean(seenNotificationKeysById[item.key]),
      })),
    [pendingNotifications, seenNotificationKeysById]
  );

  const unseenNotificationCount = useMemo(
    () =>
      notificationsWithSeenState.reduce(
        (count, item) => count + (item.isSeen ? 0 : 1),
        0
      ),
    [notificationsWithSeenState]
  );

  const bellNotifications = useMemo(() => {
    if (notificationFilter === NOTIFICATION_FILTERS.unseen) {
      return notificationsWithSeenState.filter((item) => !item.isSeen);
    }

    return notificationsWithSeenState;
  }, [notificationFilter, notificationsWithSeenState]);

  const groupedBellNotifications = useMemo(() => {
    const groupsByStudent = new Map();

    bellNotifications.forEach((item) => {
      const studentName = String(item.studentName || "N/A").trim() || "N/A";
      const phone = String(item.phone || "N/A").trim() || "N/A";
      const groupKey = `${studentName.toLowerCase()}::${phone.toLowerCase()}`;

      if (!groupsByStudent.has(groupKey)) {
        groupsByStudent.set(groupKey, {
          groupKey,
          studentName,
          phone,
          items: [],
        });
      }

      groupsByStudent.get(groupKey).items.push(item);
    });

    return Array.from(groupsByStudent.values())
      .map((group) => {
        const sortedItems = [...group.items].sort(
          (left, right) =>
            getNotificationTimestamp(right.submittedAt) -
            getNotificationTimestamp(left.submittedAt)
        );

        return {
          ...group,
          items: sortedItems,
          unseenCount: sortedItems.reduce(
            (count, item) => count + (item.isSeen ? 0 : 1),
            0
          ),
          latestSubmittedAt: sortedItems[0]?.submittedAt || null,
        };
      })
      .sort((left, right) => {
        if (right.unseenCount !== left.unseenCount) {
          return right.unseenCount - left.unseenCount;
        }

        return (
          getNotificationTimestamp(right.latestSubmittedAt) -
          getNotificationTimestamp(left.latestSubmittedAt)
        );
      });
  }, [bellNotifications]);

  useEffect(() => {
    setExpandedNotificationGroups((previousState) => {
      const validGroupKeys = new Set(
        groupedBellNotifications.map((group) => group.groupKey)
      );
      const nextState = {};

      Object.keys(previousState).forEach((groupKey) => {
        if (validGroupKeys.has(groupKey)) {
          nextState[groupKey] = previousState[groupKey];
        }
      });

      const previousKeys = Object.keys(previousState);
      const nextKeys = Object.keys(nextState);
      if (
        previousKeys.length === nextKeys.length &&
        nextKeys.every((key) => previousState[key] === nextState[key])
      ) {
        return previousState;
      }

      return nextState;
    });
  }, [groupedBellNotifications]);

  const pendingNotificationCount = pendingNotifications.length;
  const pathname = String(location.pathname || "").toLowerCase();
  const platformParam = pathname === "/select-test"
    ? new URLSearchParams(location.search || "").get("platform")
    : null;
  const isOrangeCurrent = pathname.includes("cambridge") || pathname.includes("pet-writing");
  const isGeneralCurrent =
    pathname.includes("/general") ||
    pathname.includes("create-general") ||
    pathname.includes("general-submissions") ||
    (pathname === "/select-test" && platformParam === "general");
  const isGatewayCurrent =
    pathname.includes("gateway") ||
    (pathname === "/select-test" && platformParam === "gateway");
  const isPrepareCurrent =
    pathname.includes("/exam-levels/prepare") ||
    pathname.startsWith("/prepare") ||
    pathname.startsWith("/admin/prepare") ||
    (pathname === "/select-test" && platformParam === "prepare");
  const isIxCurrent =
    (pathname.startsWith("/admin/create") && !isGeneralCurrent && !isGatewayCurrent) ||
    pathname.includes("writing-submissions") ||
    pathname.includes("reading-submissions") ||
    pathname.includes("listening-submissions");
  const isTestListCurrent =
    pathname === "/select-test" && !["gateway", "prepare"].includes(platformParam);
  const isReviewCurrent = pathname.startsWith("/review");
  const isProfileCurrent = pathname.startsWith("/profile");
  const isProgressReportsCurrent = pathname.startsWith("/admin/progress-reports");
  const isExamLevelCurrent = pathname.startsWith("/exam-levels/");
  const activeProgressReportId =
    new URLSearchParams(location.search || "").get("report") === "ielts"
      ? "ielts"
      : "general";
  const progressReportMenuItems = PROGRESS_REPORT_OPTIONS.map((report) => ({
    key: `progress-report-${report.id}`,
    label: report.label,
    to: report.to,
    iconName: "review",
    active: isProgressReportsCurrent && report.id === activeProgressReportId,
  }));
  const isTestActivityCurrent = pathname.startsWith("/admin/display-settings");
  const isTaAssessmentResultsCurrent = pathname.startsWith("/admin/ta-assessment-results");
  const isReportsCurrent =
    isProgressReportsCurrent || isTestActivityCurrent || isTaAssessmentResultsCurrent;
  const isTestsCurrent =
    isIxCurrent ||
    isGatewayCurrent ||
    isOrangeCurrent ||
    isGeneralCurrent ||
    isPrepareCurrent ||
    isTestListCurrent ||
    isExamLevelCurrent;
  const isAdminCurrent =
    pathname.startsWith("/admin/users") ||
    pathname.startsWith("/admin/teacher-permissions") ||
    pathname.startsWith("/admin/runtime-sync-metrics") ||
    pathname.startsWith("/admin/shadowing");
  const testPlatformTabs = [
    { key: "all", label: "All" },
    { key: "ix", label: "IX" },
    { key: "gateway", label: "Gateway" },
    { key: "orange", label: "Orange" },
    { key: "general", label: "General" },
    { key: "prepare", label: "Prepare" },
  ];
  const allTestsMenuItems = [
    buildAdminLinkItem("all-tests", "/select-test", "All tests", true, "tests"),
    ...examLevels
      .filter((level) => String(level.code || "").toLowerCase() !== "prepare")
      .map((level) => buildAdminLinkItem(
        `exam-level-${level.code}`,
        `/exam-levels/${encodeURIComponent(level.code)}`,
        level.name,
        true,
        "tests"
      )),
  ].filter(Boolean);
  const reportsMenuItems = [
    ...(["admin", "teacher"].includes(user?.role)
      ? [{
          key: "test-activity",
          to: "/admin/display-settings",
          label: "Test activity",
          iconName: "analytics",
          active: isTestActivityCurrent,
        }]
      : []),
    ...progressReportMenuItems,
    ...(canViewTaAssessmentResults
      ? [{
          key: "ta-assessment-results",
          to: "/admin/ta-assessment-results",
          label: "TA assessment results",
          iconName: "analytics",
          active: isTaAssessmentResultsCurrent,
        }]
      : []),
  ].filter(Boolean);
  const mobileDrawerTabs = [
    { key: "tests", label: "Tests" },
    { key: "games", label: "Games" },
    {
      key: "submissions",
      label: unseenNotificationCount > 0 ? `Submissions (${unseenNotificationCount})` : "Submissions",
    },
    { key: "reports", label: "Reports" },
    { key: "account", label: "Account" },
  ];

  const renderMenuItems = (items, onClose, variant = "dropdown") =>
    items.map((item) => {
      const isOverlayVariant = variant === "mobile" || variant === "drawer";
      const itemClassName =
        variant === "mobile"
          ? "adminNavbar__menuItem adminNavbar__mobileMenuItem"
          : variant === "drawer"
          ? "adminNavbar__menuItem adminNavbar__drawerMenuItem"
          : "adminNavbar__menuItem";

      if (item.disabled) {
        return (
          <span
            key={item.key}
            className={`${itemClassName} adminNavbar__menuItem--disabled`}
          >
            {item.iconName ? (
              <span className="adminNavbar__menuItemIcon" aria-hidden="true">
                <NavIcon name={item.iconName} />
              </span>
            ) : null}
            <span>{item.label}</span>
          </span>
        );
      }

      return (
        <Link
          key={item.key}
          to={item.to}
          className={`${itemClassName}${
            item.active ? " adminNavbar__menuItem--active" : ""
          }`}
          aria-current={item.active ? "page" : undefined}
          onMouseEnter={() => preloadAdminRoute(item.to)}
          onFocus={() => preloadAdminRoute(item.to)}
          onPointerDown={() => preloadAdminRoute(item.to)}
          onClick={(event) => {
            preloadAdminRoute(item.to);

            if (isOverlayVariant) {
              event.preventDefault();
              flushSync(() => {
                onClose?.();
              });
              navigate(item.to);
              return;
            }

            onClose?.();
          }}
        >
          {item.iconName ? (
            <span className="adminNavbar__menuItemIcon" aria-hidden="true">
              <NavIcon name={item.iconName} />
            </span>
          ) : null}
          <span>{item.label}</span>
        </Link>
      );
    });

  const renderMobileQuickLink = (to, title, meta, iconName) => (
    <Link
      key={to}
      to={to}
      className="adminNavbar__mobileQuickLink"
      onMouseEnter={() => preloadAdminRoute(to)}
      onFocus={() => preloadAdminRoute(to)}
      onPointerDown={() => preloadAdminRoute(to)}
      onClick={(event) => {
        event.preventDefault();
        preloadAdminRoute(to);
        flushSync(() => {
          closeMobileDrawer();
        });
        navigate(to);
      }}
    >
      <span className="adminNavbar__mobileQuickIcon" aria-hidden="true">
        <NavIcon name={iconName} />
      </span>
      <span className="adminNavbar__mobileQuickText">
        <span className="adminNavbar__mobileQuickTitle">{title}</span>
        <span className="adminNavbar__mobileQuickMeta">{meta}</span>
      </span>
    </Link>
  );

  const renderDesktopDrawerTabs = (sections, activeKey, onChange) => (
    <div className="adminNavbar__desktopDrawerTabs">
      {sections.map((section) => (
        <button
          key={section.key}
          type="button"
          className={`adminNavbar__desktopDrawerTab${
            activeKey === section.key ? " adminNavbar__desktopDrawerTab--active" : ""
          }`}
          onClick={() => onChange(section.key)}
        >
          {section.label}
        </button>
      ))}
    </div>
  );

  const renderDesktopDrawerSubTabs = (groups, activeKey, onChange) => (
    <div className="adminNavbar__desktopDrawerSubTabs">
      {groups.map((group) => (
        <button
          key={group.key}
          type="button"
          className={`adminNavbar__desktopDrawerSubTab${
            activeKey === group.key ? " adminNavbar__desktopDrawerSubTab--active" : ""
          }`}
          onClick={() => onChange(group.key)}
        >
          {group.label}
        </button>
      ))}
    </div>
  );

  const renderDesktopCambridgeDrawerContent = () => {
    if (!activeDesktopCambridgeSection) return null;

    return (
      <>
        {renderDesktopDrawerTabs(
          cambridgeSections,
          activeDesktopCambridgeSection.key,
          setDesktopCambridgeSection
        )}
        <div className="adminNavbar__desktopDrawerBody">
          <div className="adminNavbar__desktopDrawerSectionTitle">
            {activeDesktopCambridgeSection.title}
          </div>
          {activeDesktopCambridgeSection.groups?.length ? (
            <>
              {renderDesktopDrawerSubTabs(
                activeDesktopCambridgeSection.groups,
                activeDesktopCambridgeGroup?.key,
                setDesktopCambridgeGroup
              )}
              {activeDesktopCambridgeGroup ? (
                <>
                  <div className="adminNavbar__desktopDrawerSubTitle">
                    {activeDesktopCambridgeGroup.title}
                  </div>
                  <div className="adminNavbar__desktopDrawerList">
                    {renderMenuItems(
                      activeDesktopCambridgeGroup.items,
                      closeDesktopDrawer,
                      "drawer"
                    )}
                  </div>
                </>
              ) : null}
            </>
          ) : (
            <div className="adminNavbar__desktopDrawerList">
              {renderMenuItems(
                activeDesktopCambridgeSection.items || [],
                closeDesktopDrawer,
                "drawer"
              )}
            </div>
          )}
        </div>
      </>
    );
  };

  const renderDesktopSubmissionDrawerContent = () => {
    if (!activeDesktopSubmissionSection) return null;

    return (
      <>
        {renderDesktopDrawerTabs(
          ieltsSections,
          activeDesktopSubmissionSection.key,
          setDesktopSubmissionSection
        )}
        <div className="adminNavbar__desktopDrawerBody">
          <div className="adminNavbar__desktopDrawerSectionTitle">
            {activeDesktopSubmissionSection.title}
          </div>
          <div className="adminNavbar__desktopDrawerList">
            {renderMenuItems(
              activeDesktopSubmissionSection.items,
              closeDesktopDrawer,
              "drawer"
            )}
          </div>
        </div>
      </>
    );
  };

  const renderDesktopGeneralDrawerContent = () => {
    if (!activeDesktopGeneralSection) return null;

    return (
      <>
        {renderDesktopDrawerTabs(
          generalSections,
          activeDesktopGeneralSection.key,
          setDesktopGeneralSection
        )}
        <div className="adminNavbar__desktopDrawerBody">
          <div className="adminNavbar__desktopDrawerSectionTitle">
            {activeDesktopGeneralSection.title}
          </div>
          <div className="adminNavbar__desktopDrawerList">
            {renderMenuItems(
              activeDesktopGeneralSection.items,
              closeDesktopDrawer,
              "drawer"
            )}
          </div>
        </div>
      </>
    );
  };

  const renderDesktopGatewayDrawerContent = () => {
    if (!activeDesktopGatewaySection) return null;

    return (
      <>
        {renderDesktopDrawerTabs(
          gatewaySections,
          activeDesktopGatewaySection.key,
          setDesktopGatewaySection
        )}
        <div className="adminNavbar__desktopDrawerBody">
          <div className="adminNavbar__desktopDrawerSectionTitle">
            {activeDesktopGatewaySection.title}
          </div>
          <div className="adminNavbar__desktopDrawerList">
            {renderMenuItems(
              activeDesktopGatewaySection.items,
              closeDesktopDrawer,
              "drawer"
            )}
          </div>
        </div>
      </>
    );
  };

  const renderDesktopPrepareDrawerContent = () => {
    if (!activeDesktopPrepareSection) return null;

    return (
      <>
        {renderDesktopDrawerTabs(
          prepareSections,
          activeDesktopPrepareSection.key,
          setDesktopPrepareSection
        )}
        <div className="adminNavbar__desktopDrawerBody">
          <div className="adminNavbar__desktopDrawerSectionTitle">
            {activeDesktopPrepareSection.title}
          </div>
          <div className="adminNavbar__desktopDrawerList">
            {renderMenuItems(
              activeDesktopPrepareSection.items,
              closeDesktopDrawer,
              "drawer"
            )}
          </div>
        </div>
      </>
    );
  };

  const renderDesktopTestsDrawerContent = () => {
    let activePlatformContent = null;
    if (desktopTestPlatform === "ix") {
      activePlatformContent = renderDesktopSubmissionDrawerContent();
    } else if (desktopTestPlatform === "gateway") {
      activePlatformContent = renderDesktopGatewayDrawerContent();
    } else if (desktopTestPlatform === "orange") {
      activePlatformContent = renderDesktopCambridgeDrawerContent();
    } else if (desktopTestPlatform === "general") {
      activePlatformContent = renderDesktopGeneralDrawerContent();
    } else if (desktopTestPlatform === "prepare") {
      activePlatformContent = renderDesktopPrepareDrawerContent();
    }

    return (
      <>
        {renderDesktopDrawerTabs(
          testPlatformTabs,
          desktopTestPlatform,
          setDesktopTestPlatform
        )}
        {desktopTestPlatform === "all" ? (
          <div className="adminNavbar__desktopDrawerBody">
            <div className="adminNavbar__desktopDrawerSectionTitle">All tests</div>
            <div className="adminNavbar__desktopDrawerList">
              {renderMenuItems(allTestsMenuItems, closeDesktopDrawer, "drawer")}
            </div>
          </div>
        ) : activePlatformContent}
      </>
    );
  };

  const renderMobileTabs = (sections, activeKey, onChange) => (
    <div className="adminNavbar__mobileTabs">
      {sections.map((section) => (
        <button
          key={section.key}
          type="button"
          disabled={Boolean(section.disabled)}
          title={section.title}
          className={`adminNavbar__mobileTab${
            activeKey === section.key ? " adminNavbar__mobileTab--active" : ""
          }${
            section.disabled ? " adminNavbar__mobileTab--disabled" : ""
          }`}
          onClick={() => onChange(section.key)}
        >
          {section.label}
        </button>
      ))}
    </div>
  );

  const renderMobileCambridgeMenu = () => {
    if (!activeCambridgeSection) return null;

    return (
      <>
        <div className="adminNavbar__mobileMenuTop">
          <div className="adminNavbar__mobileMenuTitle">Orange</div>
          <div className="adminNavbar__mobileMenuHint">
            Multi-level menu with horizontal groups for easier teacher navigation.
          </div>
        </div>
        {renderMobileTabs(
          cambridgeSections,
          activeCambridgeSection.key,
          setMobileCambridgeSection
        )}
        <div
          key={`${activeCambridgeSection.key}-${activeCambridgeGroup?.key || "root"}`}
          className="adminNavbar__mobileAnimatedStage"
        >
          <div className="adminNavbar__mobileMenuBody">
          <div className="adminNavbar__mobileSectionTitle">
            {activeCambridgeSection.title}
          </div>
          {activeCambridgeSection.groups?.length ? (
            <>
              <div className="adminNavbar__mobileSubTabs">
                {activeCambridgeSection.groups.map((group) => (
                  <button
                    key={group.key}
                    type="button"
                    className={`adminNavbar__mobileSubTab${
                      activeCambridgeGroup?.key === group.key
                        ? " adminNavbar__mobileSubTab--active"
                        : ""
                    }`}
                    onClick={() => setMobileCambridgeGroup(group.key)}
                  >
                    {group.label}
                  </button>
                ))}
              </div>
              {activeCambridgeGroup ? (
                <>
                  <div className="adminNavbar__mobileSubTitle">
                    {activeCambridgeGroup.title}
                  </div>
                  {renderMenuItems(
                    activeCambridgeGroup.items,
                    closeMobileDrawer,
                    "mobile"
                  )}
                </>
              ) : null}
            </>
          ) : (
            renderMenuItems(
              activeCambridgeSection.items || [],
              closeMobileDrawer,
              "mobile"
            )
          )}
        </div>
        </div>
      </>
    );
  };

  const renderMobileSubmissionMenu = () => {
    if (!activeSubmissionSection) return null;

    return (
      <>
        <div className="adminNavbar__mobileMenuTop">
          <div className="adminNavbar__mobileMenuTitle">IX</div>
          <div className="adminNavbar__mobileMenuHint">
            Create and submissions are separated to keep the mobile menu cleaner.
          </div>
        </div>
        {renderMobileTabs(
          ieltsSections,
          activeSubmissionSection.key,
          setMobileSubmissionSection
        )}
        <div
          key={activeSubmissionSection.key}
          className="adminNavbar__mobileAnimatedStage"
        >
          <div className="adminNavbar__mobileMenuBody">
          <div className="adminNavbar__mobileSectionTitle">
            {activeSubmissionSection.title}
          </div>
          {renderMenuItems(activeSubmissionSection.items, closeMobileDrawer, "mobile")}
        </div>
        </div>
      </>
    );
  };

  const renderMobileGeneralMenu = () => {
    if (!activeGeneralSection) return null;

    return (
      <>
        <div className="adminNavbar__mobileMenuTop">
          <div className="adminNavbar__mobileMenuTitle">{generalDisplayName}</div>
          <div className="adminNavbar__mobileMenuHint">
            Create {generalDisplayName} reading, listening, and review student submissions.
          </div>
        </div>
        {renderMobileTabs(
          generalSections,
          activeGeneralSection.key,
          setMobileGeneralSection
        )}
        <div
          key={activeGeneralSection.key}
          className="adminNavbar__mobileAnimatedStage"
        >
          <div className="adminNavbar__mobileMenuBody">
            <div className="adminNavbar__mobileSectionTitle">
              {activeGeneralSection.title}
            </div>
            {renderMenuItems(activeGeneralSection.items, closeMobileDrawer, "mobile")}
          </div>
        </div>
      </>
    );
  };

  const renderMobileGatewayMenu = () => {
    if (!activeGatewaySection) return null;

    return (
      <>
        <div className="adminNavbar__mobileMenuTop">
          <div className="adminNavbar__mobileMenuTitle">Gateway</div>
          <div className="adminNavbar__mobileMenuHint">
            Create Gateway tests, browse the library, and review submissions.
          </div>
        </div>
        {renderMobileTabs(
          gatewaySections,
          activeGatewaySection.key,
          setMobileGatewaySection
        )}
        <div
          key={activeGatewaySection.key}
          className="adminNavbar__mobileAnimatedStage"
        >
          <div className="adminNavbar__mobileMenuBody">
            <div className="adminNavbar__mobileSectionTitle">
              {activeGatewaySection.title}
            </div>
            {renderMenuItems(activeGatewaySection.items, closeMobileDrawer, "mobile")}
          </div>
        </div>
      </>
    );
  };

  const renderMobilePrepareMenu = () => {
    if (!activePrepareSection) return null;

    return (
      <>
        <div className="adminNavbar__mobileMenuTop">
          <div className="adminNavbar__mobileMenuTitle">Prepare</div>
          <div className="adminNavbar__mobileMenuHint">
            Create Prepare tests, browse the library, and review submissions.
          </div>
        </div>
        {renderMobileTabs(
          prepareSections,
          activePrepareSection.key,
          setMobilePrepareSection
        )}
        <div
          key={activePrepareSection.key}
          className="adminNavbar__mobileAnimatedStage"
        >
          <div className="adminNavbar__mobileMenuBody">
            <div className="adminNavbar__mobileSectionTitle">
              {activePrepareSection.title}
            </div>
            {renderMenuItems(activePrepareSection.items, closeMobileDrawer, "mobile")}
          </div>
        </div>
      </>
    );
  };

  const renderMobileTestsMenu = () => {
    let activePlatformContent = null;
    if (mobileTestPlatform === "ix") {
      activePlatformContent = renderMobileSubmissionMenu();
    } else if (mobileTestPlatform === "gateway") {
      activePlatformContent = renderMobileGatewayMenu();
    } else if (mobileTestPlatform === "orange") {
      activePlatformContent = renderMobileCambridgeMenu();
    } else if (mobileTestPlatform === "general") {
      activePlatformContent = renderMobileGeneralMenu();
    } else if (mobileTestPlatform === "prepare") {
      activePlatformContent = renderMobilePrepareMenu();
    }

    return (
      <section aria-label="Tests navigation">
        {renderMobileTabs(testPlatformTabs, mobileTestPlatform, setMobileTestPlatform)}
        <div
          key={mobileTestPlatform}
          className="adminNavbar__mobileAnimatedStage"
        >
          {mobileTestPlatform === "all" ? (
            <>
              <div className="adminNavbar__mobileMenuTop">
                <div className="adminNavbar__mobileMenuTitle">All tests</div>
                <div className="adminNavbar__mobileMenuHint">
                  Browse test libraries and exam levels.
                </div>
              </div>
              <div className="adminNavbar__mobileMenuBody adminNavbar__mobileMenuBody--compact">
                {renderMenuItems(allTestsMenuItems, closeMobileDrawer, "mobile")}
              </div>
            </>
          ) : activePlatformContent}
        </div>
      </section>
    );
  };

  const renderMobileReportsMenu = () => (
    <>
      <div className="adminNavbar__mobileMenuTop">
        <div className="adminNavbar__mobileMenuTitle">Reports</div>
        <div className="adminNavbar__mobileMenuHint">
          Review activity and progress reports.
        </div>
      </div>
      <div className="adminNavbar__mobileMenuBody adminNavbar__mobileMenuBody--compact">
        {renderMenuItems(reportsMenuItems, closeMobileDrawer, "mobile")}
      </div>
    </>
  );

  const renderMobileGamesMenu = () => (
    <>
      <div className="adminNavbar__mobileMenuTop">
        <div className="adminNavbar__mobileMenuTitle">Games</div>
        <div className="adminNavbar__mobileMenuHint">
          Browse English practice games by level.
        </div>
      </div>
      <div className="adminNavbar__mobileMenuBody adminNavbar__mobileMenuBody--compact">
        {renderMobileQuickLink("/games", "Open Games", "Browse games by level", "tests")}
      </div>
    </>
  );

  const renderMobileAccountMenu = () => (
    <>
      <div className="adminNavbar__mobileMenuTop">
        <div className="adminNavbar__mobileMenuTitle">Account</div>
        <div className="adminNavbar__mobileMenuHint">
          Manage your profile and account settings.
        </div>
      </div>
      <div className="adminNavbar__mobileMenuBody adminNavbar__mobileMenuBody--compact">
        {renderMobileQuickLink(
          "/profile",
          "Profile",
          "Manage your profile",
          "user"
        )}
        {user?.role === "admin" ? (
          <>
            <div className="adminNavbar__mobileSectionTitle">Admin</div>
            {renderMenuItems(adminItems, closeMobileDrawer, "mobile")}
          </>
        ) : null}
        <button
          type="button"
          className="adminNavbar__mobileLogout"
          onClick={handleLogout}
        >
          <span className="adminNavbar__mobileQuickIcon" aria-hidden="true">
            <NavIcon name="logout" />
          </span>
          <span className="adminNavbar__mobileQuickText">
            <span className="adminNavbar__mobileQuickTitle">Log Out</span>
            <span className="adminNavbar__mobileQuickMeta">Sign out</span>
          </span>
        </button>
      </div>
    </>
  );

  const renderMobileAlerts = () => (
    <>
      <div className="adminNavbar__mobileMenuTop">
        <div className="adminNavbar__mobileMenuTitle">Submissions</div>
        <div className="adminNavbar__mobileMenuHint">
          Review the queue and pending submissions.
        </div>
      </div>
      <div className="adminNavbar__mobileMenuBody adminNavbar__mobileMenuBody--compact">
        <div className="adminNavbar__mobileSectionTitle">Review queue</div>
        {renderMobileQuickLink("/review", "Open review queue", "Jump straight to the teacher review page", "inbox")}
        {pendingNotificationCount === 0 ? (
          <div className="adminNavbar__mobileEmptyState">No pending submissions.</div>
        ) : (
          <div className="adminNavbar__mobileAlertsList">
            {pendingNotifications.slice(0, 10).map((item) => (
              <button
                key={item.key}
                type="button"
                className="adminNavbar__mobileAlertItem"
                onClick={() => {
                  handlePendingNotificationClick(item);
                }}
              >
                <span className="adminNavbar__mobileAlertLine">
                  <span className="adminNavbar__mobileAlertIcon" aria-hidden="true"><NavIcon name="user" /></span>
                  <span className="adminNavbar__mobileAlertName">{item.category}: {item.studentName}</span>
                </span>
                <span className="adminNavbar__mobileAlertLine">
                  <span className="adminNavbar__mobileAlertIcon" aria-hidden="true"><NavIcon name="phone" /></span>
                  <span className="adminNavbar__mobileAlertMeta">{item.phone}</span>
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );

  const renderMobileDrawerContent = () => {
    if (mobileDrawerTab === "tests") {
      return renderMobileTestsMenu();
    }

    if (mobileDrawerTab === "games") {
      return renderMobileGamesMenu();
    }

    if (mobileDrawerTab === "submissions") {
      return renderMobileAlerts();
    }

    if (mobileDrawerTab === "reports") {
      return renderMobileReportsMenu();
    }

    return renderMobileAccountMenu();
  };

  const mobileDrawer =
    mobileDrawerOpen && typeof document !== "undefined"
      ? createPortal(
          <>
            <button
              type="button"
              className="adminNavbar__drawerBackdrop"
              aria-label="Close navigation menu"
              onClick={closeMobileDrawer}
            />
            <aside className="adminNavbar__drawerPanel" role="dialog" aria-modal="true">
              <div className="adminNavbar__drawerHeader">
                <div className="adminNavbar__drawerBrand">
                  <img
                    src={hostPath("uploads/staredu.jpg")}
                    alt="Logo"
                    className="adminNavbar__drawerLogo"
                  />
                  <div className="adminNavbar__drawerBrandText">
                    <div className="adminNavbar__drawerBrandTitle">Navigation</div>
                    <div className="adminNavbar__drawerBrandMeta">
                      Tests, submissions, reports, and account.
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  className="adminNavbar__drawerClose"
                  onClick={closeMobileDrawer}
                  aria-label="Close navigation menu"
                >
                  <NavIcon name="close" />
                </button>
              </div>

              {renderMobileTabs(mobileDrawerTabs, mobileDrawerTab, (tab) => {
                if (tab === "games") {
                  closeMobileDrawer();
                  navigate("/games");
                  return;
                }
                setMobileDrawerTab(tab);
              })}

              <div
                key={mobileDrawerTab}
                className="adminNavbar__drawerContent adminNavbar__drawerStage"
              >
                {renderMobileDrawerContent()}
              </div>
            </aside>
          </>,
          document.body
        )
      : null;
  const desktopMenuDrawer =
    !isCompactMenu && desktopDrawerVisible && typeof document !== "undefined"
      ? createPortal(
          <>
            <button
              type="button"
              className="adminNavbar__desktopDrawerBackdrop"
              aria-label="Close navigation drawer"
              onClick={closeDesktopDrawer}
            />
            <aside
              className="adminNavbar__desktopDrawerPanel"
              role="dialog"
              aria-modal="true"
              aria-label={
                desktopDrawerMode === "tests"
                  ? "Tests menu"
                  : desktopDrawerMode === "orange"
                  ? "Orange menu"
                  : desktopDrawerMode === "gateway"
                  ? "Gateway menu"
                  : desktopDrawerMode === "prepare"
                  ? "Prepare menu"
                  : desktopDrawerMode === "general"
                  ? `${generalDisplayName} menu`
                  : "IX menu"
              }
            >
              <div className="adminNavbar__desktopDrawerHeader">
                <div className="adminNavbar__desktopDrawerIntro">
                  <span className="adminNavbar__desktopDrawerIcon" aria-hidden="true">
                    <NavIcon
                      name={
                        desktopDrawerMode === "tests"
                          ? "tests"
                          : desktopDrawerMode === "orange"
                          ? "cambridge"
                          : desktopDrawerMode === "gateway"
                          ? "reading"
                          : desktopDrawerMode === "prepare"
                          ? "reading"
                          : "tests"
                      }
                    />
                  </span>
                  <div className="adminNavbar__desktopDrawerIntroText">
                    <div className="adminNavbar__desktopDrawerEyebrow">
                      Teacher Navigation
                    </div>
                    <div className="adminNavbar__desktopDrawerTitle">
                      {desktopDrawerMode === "tests"
                        ? "Tests"
                        : desktopDrawerMode === "orange"
                        ? "Orange Drawer"
                        : desktopDrawerMode === "gateway"
                        ? "Gateway Drawer"
                        : desktopDrawerMode === "prepare"
                        ? "Prepare Drawer"
                        : desktopDrawerMode === "general"
                        ? `${generalDisplayName} Drawer`
                        : "IX Drawer"}
                    </div>
                    <div className="adminNavbar__desktopDrawerMeta">
                      {desktopDrawerMode === "tests"
                        ? "Create and browse tests by program."
                        : desktopDrawerMode === "orange"
                        ? "Cambridge creation and submissions collected into a cleaner side panel."
                        : desktopDrawerMode === "gateway"
                        ? "Gateway creation, test library, and submissions in a dedicated side panel."
                        : desktopDrawerMode === "prepare"
                        ? "Prepare creation, test library, and submissions in a dedicated side panel."
                        : desktopDrawerMode === "general"
                        ? `${generalDisplayName} creation and submissions in a dedicated side panel.`
                        : "Create and review IELTS tests without a crowded dropdown menu."}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  className="adminNavbar__desktopDrawerClose"
                  onClick={closeDesktopDrawer}
                  aria-label="Close navigation drawer"
                >
                  <NavIcon name="close" />
                </button>
              </div>

              <div
                key={`${desktopDrawerMode}-${desktopTestPlatform}`}
                className="adminNavbar__desktopDrawerStage"
              >
                {desktopDrawerMode === "tests" && renderDesktopTestsDrawerContent()}
                {desktopDrawerMode === "orange" && renderDesktopCambridgeDrawerContent()}
                {desktopDrawerMode === "ix" && renderDesktopSubmissionDrawerContent()}
                {desktopDrawerMode === "general" && renderDesktopGeneralDrawerContent()}
                {desktopDrawerMode === "gateway" && renderDesktopGatewayDrawerContent()}
                {desktopDrawerMode === "prepare" && renderDesktopPrepareDrawerContent()}
              </div>
            </aside>
          </>,
          document.body
        )
      : null;

  if (isCompactMenu) {
    return (
      <nav className="adminNavbar adminNavbar--compact">
        <div className="adminNavbar__mobileBar">
          <Link to="/select-test" className="adminNavbar__logoLink" title="Tests">
            <img
              src={hostPath("uploads/staredu.jpg")}
              alt="Logo"
              className="adminNavbar__logo"
            />
          </Link>

          <button
            type="button"
            className="adminNavbar__mobileMenuButton"
            onClick={toggleMobileDrawer}
            aria-label={mobileDrawerOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileDrawerOpen}
          >
            <span
              className={`adminNavbar__hamburger${
                mobileDrawerOpen ? " adminNavbar__hamburger--open" : ""
              }`}
              aria-hidden="true"
            >
              <span className="adminNavbar__hamburgerLine" />
              <span className="adminNavbar__hamburgerLine" />
              <span className="adminNavbar__hamburgerLine" />
            </span>
            <span className="adminNavbar__srOnly">
              {mobileDrawerOpen ? "Close menu" : "Open menu"}
            </span>
            {pendingNotificationCount > 0 && (
              <span className="adminNavbar__mobileMenuBadge">{pendingNotificationCount}</span>
            )}
          </button>
        </div>

        {mobileDrawer}
      </nav>
    );
  }

  return (
    <>
    <nav ref={navRef} className="adminNavbar">
      <div className="adminNavbar__left">
        <Link to="/select-test" className="adminNavbar__logoLink" title="Tests">
          <img
            src={hostPath("uploads/staredu.jpg")}
            alt="Logo"
            className="adminNavbar__logo"
          />
        </Link>

        <button
          type="button"
          className={`adminNavbar__link adminNavbar__dropdownToggle${
            isTestsCurrent || desktopDrawerMode === "tests" ? " adminNavbar__link--active" : ""
          }`}
          onClick={() => toggleDesktopDrawer("tests")}
          title="Tests"
          aria-haspopup="dialog"
          aria-expanded={desktopDrawerMode === "tests"}
        >
          <span className="adminNavbar__icon" aria-hidden="true"><NavIcon name="tests" /></span>
          <span className="adminNavbar__label">Tests</span>
          <span className="adminNavbar__caret"><NavIcon name="chevron-down" /></span>
        </button>

        <Link
          to="/games"
          className={`adminNavbar__link${pathname.startsWith("/games") ? " adminNavbar__link--active" : ""}`}
          title="Games"
          aria-current={pathname.startsWith("/games") ? "page" : undefined}
        >
          <span className="adminNavbar__label">Games</span>
        </Link>

        <Link
          to="/review"
          className={`adminNavbar__link${isReviewCurrent ? " adminNavbar__link--active" : ""}`}
          title="Submissions"
          aria-current={isReviewCurrent ? "page" : undefined}
        >
          <span className="adminNavbar__icon" aria-hidden="true"><NavIcon name="review" /></span>
          <span className="adminNavbar__label">Submissions</span>
        </Link>

        {["admin", "teacher"].includes(user?.role) && (
          <div
            className="adminNavbar__dropdown"
            ref={progressReportsDropdownRef}
          >
            <button
              ref={progressReportsDropdownToggleRef}
              type="button"
              className={`adminNavbar__link adminNavbar__dropdownToggle adminNavbar__progressReportsToggle${
                isReportsCurrent || progressReportsDropdownVisible
                  ? " adminNavbar__link--active"
                  : ""
              }`}
              title="Reports"
              aria-expanded={progressReportsDropdownVisible}
              aria-controls="admin-navbar-reports-options"
              onClick={() => {
                setAdminDropdownVisible(false);
                setNotificationDropdownVisible(false);
                setDesktopDrawerMode(null);
                setProgressReportsDropdownVisible((isVisible) => !isVisible);
              }}
            >
              <span className="adminNavbar__icon" aria-hidden="true">
                <NavIcon name="review" />
              </span>
              <span className="adminNavbar__label">Reports</span>
              <span className="adminNavbar__caret" aria-hidden="true">
                <NavIcon name="chevron-down" />
              </span>
            </button>
            {progressReportsDropdownVisible ? (
              <div
                id="admin-navbar-reports-options"
                className="adminNavbar__menu"
              >
                {renderMenuItems(reportsMenuItems, () => setProgressReportsDropdownVisible(false))}
              </div>
            ) : null}
          </div>
        )}

        <div
          className={`adminNavbar__bellWrap${unseenNotificationCount > 0 ? " adminNavbar__bellWrap--shake" : ""}`}
        >
          <div
            className={
              `adminNavbar__bell${notificationDropdownVisible ? " adminNavbar__bell--active" : ""}`
            }
            onClick={() =>
              setNotificationDropdownVisible(!notificationDropdownVisible)
            }
            title="Pending submissions"
          >
            <NavIcon name="notifications" />
          </div>
          {unseenNotificationCount > 0 && (
            <span className="adminNavbar__badge">
              {unseenNotificationCount}
            </span>
          )}
        </div>

        {notificationDropdownVisible && (
          <div ref={notificationDropdownRef} className="adminNavbar__notifyMenu">
            <div className="adminNavbar__notifyMenuHeader">
              <div className="adminNavbar__notifyMenuTitleRow">
                <div className="adminNavbar__notifyMenuTitle">Pending submissions</div>
                <button
                  type="button"
                  className="adminNavbar__notifyAction"
                  onClick={markAllNotificationsAsSeen}
                  disabled={unseenNotificationCount === 0}
                >
                  Mark all seen
                </button>
              </div>
              <div className="adminNavbar__notifyMenuStats">
                <span>{pendingNotificationCount} total</span>
                <span>{unseenNotificationCount} unseen</span>
              </div>
              <div className="adminNavbar__notifyFilterRow" role="tablist" aria-label="Notification filters">
                <button
                  type="button"
                  role="tab"
                  aria-selected={notificationFilter === NOTIFICATION_FILTERS.unseen}
                  className={`adminNavbar__notifyFilterButton${
                    notificationFilter === NOTIFICATION_FILTERS.unseen
                      ? " adminNavbar__notifyFilterButton--active"
                      : ""
                  }`}
                  onClick={() => setNotificationFilter(NOTIFICATION_FILTERS.unseen)}
                >
                  Unseen
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={notificationFilter === NOTIFICATION_FILTERS.all}
                  className={`adminNavbar__notifyFilterButton${
                    notificationFilter === NOTIFICATION_FILTERS.all
                      ? " adminNavbar__notifyFilterButton--active"
                      : ""
                  }`}
                  onClick={() => setNotificationFilter(NOTIFICATION_FILTERS.all)}
                >
                  All
                </button>
              </div>
            </div>

            <div className="adminNavbar__notifyMenuBody">
              {pendingNotificationCount === 0 ? (
                <div className="adminNavbar__notifyEmptyState">No pending submissions.</div>
              ) : groupedBellNotifications.length === 0 ? (
                <div className="adminNavbar__notifyEmptyState">
                  No submissions in this filter.
                </div>
              ) : (
                groupedBellNotifications.map((group) => {
                  const isExpanded = Boolean(expandedNotificationGroups[group.groupKey]);

                  return (
                    <div key={group.groupKey} className="adminNavbar__notifyGroup">
                      <button
                        type="button"
                        className="adminNavbar__notifyGroupToggle"
                        onClick={() => toggleNotificationGroup(group.groupKey)}
                      >
                        <span className="adminNavbar__notifyGroupIdentity">
                          <span className="adminNavbar__notifyItemIcon" aria-hidden="true">
                            <NavIcon name="user" />
                          </span>
                          <span className="adminNavbar__notifyGroupText">
                            <span className="adminNavbar__notifyGroupName">{group.studentName}</span>
                            <span className="adminNavbar__notifyGroupPhone">{group.phone}</span>
                          </span>
                        </span>
                        <span className="adminNavbar__notifyGroupRight">
                          <span className="adminNavbar__notifyGroupCount">
                            {group.unseenCount > 0
                              ? `${group.unseenCount} new`
                              : `${group.items.length} items`}
                          </span>
                          <span
                            className={`adminNavbar__notifyGroupChevron${
                              isExpanded ? " adminNavbar__notifyGroupChevron--open" : ""
                            }`}
                            aria-hidden="true"
                          >
                            <NavIcon name="chevron-down" />
                          </span>
                        </span>
                      </button>

                      {isExpanded && (
                        <div className="adminNavbar__notifyGroupItems">
                          {group.items.map((item) => (
                            <div
                              key={item.key}
                              className="adminNavbar__notifyItemWrap"
                            >
                              <button
                                type="button"
                                className={`adminNavbar__notifyItem${
                                  item.isSeen
                                    ? " adminNavbar__notifyItem--seen"
                                    : " adminNavbar__notifyItem--unseen"
                                }`}
                                onClick={() => handlePendingNotificationClick(item)}
                              >
                                <div className="adminNavbar__notifyItemRow">
                                  <span className="adminNavbar__notifyItemCategory">
                                    {item.isTaAssessment
                                      ? `Lần ${item.attemptNumber} · ${
                                          item.passed ? "ĐẠT" : "CHƯA ĐẠT"
                                        } · ${item.score}/${item.totalQuestions}`
                                      : item.category}
                                  </span>
                                  <span
                                    className="adminNavbar__notifyItemTime"
                                    title={formatNotificationDateTime(item.submittedAt)}
                                  >
                                    {formatNotificationTimeAgo(item.submittedAt)}
                                  </span>
                                </div>
                                <div className="adminNavbar__notifyItemMeta">
                                  <span className="adminNavbar__notifyItemIcon" aria-hidden="true">
                                    <NavIcon name="phone" />
                                  </span>
                                  <span>{item.phone}</span>
                                </div>
                                {item.isTaAssessment ? (
                                  <span className="adminNavbar__taNotificationHint">
                                    Mở chi tiết lượt làm
                                  </span>
                                ) : null}
                              </button>
                              {item.isTaAssessment ? (
                                <button
                                  type="button"
                                  className="adminNavbar__taReminderButton"
                                  onClick={() => void handleTaAssessmentReminder(item)}
                                  disabled={taReminderSendingId === item.id}
                                >
                                  {taReminderSendingId === item.id
                                    ? "Đang gửi..."
                                    : item.managerReminderAt
                                    ? "Nhắc lại TA đọc sổ tay"
                                    : "Nhắc TA đọc sổ tay"}
                                </button>
                              ) : null}
                              {item.isTaAssessment && taReminderError ? (
                                <p className="adminNavbar__taReminderError" role="alert">
                                  {taReminderError}
                                </p>
                              ) : null}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            <div className="adminNavbar__notifyMenuFooter">
              <button
                type="button"
                className="adminNavbar__notifyOpenReview"
                onClick={handleOpenReviewFromNotifications}
              >
                Open review queue
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="adminNavbar__right">
        <div className="adminNavbar__dropdown" ref={adminDropdownRef}>
          <button
            type="button"
            className={`adminNavbar__teacherName${
              isProfileCurrent || isAdminCurrent || adminDropdownVisible
                ? " adminNavbar__teacherName--active"
                : ""
            }`}
            title="Account"
            aria-haspopup="menu"
            aria-expanded={adminDropdownVisible}
            onClick={() => {
              setNotificationDropdownVisible(false);
              setProgressReportsDropdownVisible(false);
              setDesktopDrawerMode(null);
              setAdminDropdownVisible((isVisible) => !isVisible);
            }}
          >
            <span className="adminNavbar__icon adminNavbar__icon--user" aria-hidden="true">
              <NavIcon name="user" />
            </span>
            <span>{userDisplayName}</span>
            <span className="adminNavbar__caret" aria-hidden="true">
              <NavIcon name="chevron-down" />
            </span>
          </button>
          {adminDropdownVisible ? (
            <div className="adminNavbar__menu adminNavbar__accountMenu" role="menu">
              {renderMenuItems(
                [buildAdminLinkItem("profile", "/profile", "Profile", true, "user")],
                closeAdminMenu
              )}
              {user?.role === "admin" ? (
                <>
                  <div className="adminNavbar__accountMenuSectionTitle">Admin</div>
                  {renderMenuItems(adminItems, closeAdminMenu)}
                </>
              ) : null}
              <button
                type="button"
                className="adminNavbar__accountLogout"
                onClick={handleLogout}
              >
                <span className="adminNavbar__icon" aria-hidden="true">
                  <NavIcon name="logout" />
                </span>
                <span>Log Out</span>
              </button>
            </div>
          ) : null}
        </div>
      </div>

    </nav>
    <div
      className="adminNavbar__spacer"
      aria-hidden="true"
      style={{ height: desktopNavbarHeight }}
    />
    {desktopMenuDrawer}
    </>
  );
};

export default AdminNavbar;
