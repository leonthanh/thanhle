import React, { useEffect, useLayoutEffect, useState, useCallback, useRef } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiPath, authFetch, hostPath, logoutAuthSession } from "../utils/api";
import { hasAnyVisibleCambridgeFeedback } from "../utils/cambridgeFeedback";
import {
  IX_HUB_PATH,
  ORANGE_HUB_PATH,
  GENERAL_HUB_PATH,
  GATEWAY_HUB_PATH,
  PREPARE_HUB_PATH,
} from "../config/examRegistry";
import { useDisplaySettings } from "../contexts/DisplaySettingsContext";
import XpChip from "./XpChip";
import "./StudentNavbar.css";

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
    case "feedback":
      return (
        <svg {...sharedProps}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16l4-3h10a2 2 0 0 0 2-2V8z" />
          <path d="M14 2v6h6" />
          <path d="m9 12 2 2 4-4" />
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
    case "notifications":
      return (
        <svg {...sharedProps}>
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <path d="M10.3 21a2 2 0 0 0 3.4 0" />
        </svg>
      );
    case "inbox":
      return (
        <svg {...sharedProps}>
          <path d="M4 5h16v12H4z" />
          <path d="M4 13h4l2 3h4l2-3h4" />
        </svg>
      );
    case "more":
      return (
        <svg {...sharedProps}>
          <circle cx="5" cy="12" r="1.5" />
          <circle cx="12" cy="12" r="1.5" />
          <circle cx="19" cy="12" r="1.5" />
        </svg>
      );
    default:
      return null;
  }
};

const StudentNavbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [examLevels, setExamLevels] = useState([]);
  const [taAssessmentEligible, setTaAssessmentEligible] = useState(false);
  const [taAssessmentNotifications, setTaAssessmentNotifications] = useState([]);
  const [taNotificationsOpen, setTaNotificationsOpen] = useState(false);
  const [taNotificationError, setTaNotificationError] = useState("");

  const [writingFeedbackCount, setWritingFeedbackCount] = useState(0);
  const [readingFeedbackCount, setReadingFeedbackCount] = useState(0);
  const [listeningFeedbackCount, setListeningFeedbackCount] = useState(0);
  const [cambridgeFeedbackCount, setCambridgeFeedbackCount] = useState(0);
  const [gatewayFeedbackCount, setGatewayFeedbackCount] = useState(0);
  const [generalFeedbackCount, setGeneralFeedbackCount] = useState(0);
  const [prepareFeedbackCount, setPrepareFeedbackCount] = useState(0);
  const [testsDropdownVisible, setTestsDropdownVisible] = useState(false);
  const [isCompactMenu, setIsCompactMenu] = useState(
    typeof window !== "undefined" ? window.innerWidth <= 520 : false
  );
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [mobileDrawerTab, setMobileDrawerTab] = useState("tests");
  const [desktopNavbarHeight, setDesktopNavbarHeight] = useState(0);
  const testsDropdownRef = useRef(null);
  const taNotificationsRef = useRef(null);
  const accountDropdownRef = useRef(null);
  const navRef = useRef(null);
  const [accountMenuVisible, setAccountMenuVisible] = useState(false);
  const { displayLabels } = useDisplaySettings();
  const generalDisplayName = String(displayLabels?.generalDisplayName || "General").trim() || "General";

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error("Failed to parse stored user:", e);
        localStorage.removeItem("user");
        navigate("/login");
      }
    } else {
      navigate("/login");
    }
  }, [navigate]);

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
    if (user?.role !== "student") {
      setTaAssessmentEligible(false);
      return undefined;
    }

    let mounted = true;
    authFetch(apiPath("ta-assessments/eligibility"))
      .then(async (response) => {
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(payload?.message || "Could not check TA assessment access.");
        }
        if (mounted) setTaAssessmentEligible(payload?.eligible === true);
      })
      .catch((error) => {
        console.error("Failed to check TA assessment access:", error);
        if (mounted) setTaAssessmentEligible(false);
      });

    return () => {
      mounted = false;
    };
  }, [user?.id, user?.role]);

  const fetchTaAssessmentNotifications = useCallback(async () => {
    if (user?.role !== "student" || !taAssessmentEligible) {
      setTaAssessmentNotifications([]);
      return;
    }

    try {
      const response = await authFetch(apiPath("ta-assessments/my-notifications"));
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(payload?.message || "Không thể tải thông báo bài làm TA.");
      }
      if (!Array.isArray(payload?.notifications)) {
        throw new Error("Danh sách thông báo bài làm TA không hợp lệ.");
      }
      setTaAssessmentNotifications(payload.notifications);
      setTaNotificationError("");
    } catch (error) {
      console.error("Failed to load TA assessment notifications:", error);
      setTaNotificationError(error.message || "Không thể tải thông báo bài làm TA.");
    }
  }, [user?.role, taAssessmentEligible]);

  useEffect(() => {
    if (user?.role !== "student" || !taAssessmentEligible) return undefined;
    void fetchTaAssessmentNotifications();
    const interval = window.setInterval(fetchTaAssessmentNotifications, 30000);
    return () => window.clearInterval(interval);
  }, [user?.role, taAssessmentEligible, fetchTaAssessmentNotifications]);

  const markTaAssessmentNotificationSeen = async (attemptId) => {
    setTaNotificationError("");
    try {
      const response = await authFetch(
        apiPath(`ta-assessments/my-notifications/${attemptId}/seen`),
        { method: "POST" }
      );
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(payload?.message || "Không thể cập nhật thông báo.");
      }
      await fetchTaAssessmentNotifications();
    } catch (error) {
      console.error("Failed to mark TA assessment notification as seen:", error);
      setTaNotificationError(error.message || "Không thể cập nhật thông báo.");
    }
  };

  const fetchNotifications = useCallback(async () => {
    if (!user?.phone) return;

    try {
      // Fetch Writing notifications
      const submissionsRes = await fetch(apiPath("writing/list")).then((res) =>
        res.json()
      );

      const mySubs = submissionsRes.filter(
        (sub) => sub.userPhone === user.phone
      );

      const unseenWritingFeedbacks = mySubs.filter(
        (sub) => sub.feedback && !sub.feedbackSeen
      );

      setWritingFeedbackCount(unseenWritingFeedbacks.length);

      // Fetch Reading notifications
      try {
        const readingRes = await fetch(apiPath(`reading-submissions/unseen-count/${user.phone}`));
        if (readingRes.ok) {
          const { count } = await readingRes.json();
          setReadingFeedbackCount(count || 0);
        }
      } catch (err) {
        console.error("Failed to load reading notifications:", err);
        setReadingFeedbackCount(0);
      }

      // Fetch Listening notifications
      try {
        const listeningRes = await fetch(apiPath(`listening-submissions/unseen-count/${user.phone}`));
        if (listeningRes.ok) {
          const { count } = await listeningRes.json();
          setListeningFeedbackCount(count || 0);
        }
      } catch (err) {
        console.error("Failed to load listening notifications:", err);
        setListeningFeedbackCount(0);
      }

      // Fetch Cambridge notifications
      try {
        const camRes = await fetch(apiPath(`cambridge/submissions/unseen-count/${user.phone}`));
        if (camRes.ok) {
          const { count } = await camRes.json();
          setCambridgeFeedbackCount(count || 0);
        }
      } catch (err) {
        console.error("Failed to load Cambridge notifications:", err);
        setCambridgeFeedbackCount(0);
      }

      try {
        const gatewayRes = await fetch(apiPath(`gateway/submissions/unseen-count/${user.phone}`));
        if (gatewayRes.ok) {
          const { count } = await gatewayRes.json();
          setGatewayFeedbackCount(count || 0);
        }
      } catch (err) {
        console.error("Failed to load Gateway notifications:", err);
        setGatewayFeedbackCount(0);
      }

      try {
        const generalRes = await fetch(apiPath(`general/submissions/unseen-count/${user.phone}`));
        if (generalRes.ok) {
          const { count } = await generalRes.json();
          setGeneralFeedbackCount(count || 0);
        }
      } catch (err) {
        console.error("Failed to load General notifications:", err);
        setGeneralFeedbackCount(0);
      }

      try {
        const prepareRes = await authFetch(apiPath("exam-levels/my-feedback"));
        if (prepareRes.ok) {
          const prepareSubs = await prepareRes.json();
          setPrepareFeedbackCount(
            (Array.isArray(prepareSubs) ? prepareSubs : []).filter((sub) => sub.feedbackSeen === false).length
          );
        }
      } catch (err) {
        console.error("Failed to load Prepare notifications:", err);
        setPrepareFeedbackCount(0);
      }
    } catch (err) {
      console.error("Failed to load notifications:", err);
    }
  }, [user]);

  useEffect(() => {
    if (user?.phone) {
      fetchNotifications();
    }
  }, [user, fetchNotifications]);

  useEffect(() => {
    const handleFeedbackSeen = () => {
      fetchNotifications();
    };
    window.addEventListener("feedbackSeen", handleFeedbackSeen);
    return () => {
      window.removeEventListener("feedbackSeen", handleFeedbackSeen);
    };
  }, [fetchNotifications]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        testsDropdownRef.current &&
        !testsDropdownRef.current.contains(event.target)
      ) {
        setTestsDropdownVisible(false);
      }
      if (
        accountDropdownRef.current &&
        !accountDropdownRef.current.contains(event.target)
      ) {
        setAccountMenuVisible(false);
      }
      if (
        taNotificationsRef.current &&
        !taNotificationsRef.current.contains(event.target)
      ) {
        setTaNotificationsOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setTestsDropdownVisible(false);
        setAccountMenuVisible(false);
        setTaNotificationsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    const handleResize = () => {
      const compact = window.innerWidth <= 520;
      setIsCompactMenu(compact);
      if (!compact) {
        setMobileDrawerOpen(false);
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return undefined;

    const originalOverflow = document.body.style.overflow;
    if (isCompactMenu && mobileDrawerOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = originalOverflow || "";
    }

    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isCompactMenu, mobileDrawerOpen]);

  useEffect(() => {
    setMobileDrawerOpen(false);
    setTestsDropdownVisible(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const interval = setInterval(() => {
      let updatedUser = null;
      try {
        updatedUser = JSON.parse(localStorage.getItem("user") || "null");
      } catch (err) {
        localStorage.removeItem("user");
        updatedUser = null;
      }
      if (updatedUser?.lastFeedbackCheck !== user?.lastFeedbackCheck) {
        setUser(updatedUser);
        fetchNotifications();
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [user, fetchNotifications]);

  useLayoutEffect(() => {
    if (typeof window === "undefined") return undefined;

    if (isCompactMenu || !user) {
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
  }, [isCompactMenu, user]);

  const markFeedbackAsSeen = async () => {
    try {
      // Mark Writing feedback as seen
      const res = await fetch(apiPath("writing/list"));
      const allSubs = await res.json();
      const mySubs = allSubs.filter(
        (sub) =>
          sub.userPhone === user.phone && sub.feedback && !sub.feedbackSeen
      );
      const writingUnseenIds = mySubs.map((sub) => sub.id);

      if (writingUnseenIds.length > 0) {
        await fetch(apiPath("writing/mark-feedback-seen"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ids: writingUnseenIds }),
        });
      }

      // Mark Reading feedback as seen
      try {
        const readingRes = await fetch(apiPath(`reading-submissions/user/${user.phone}`));
        if (readingRes.ok) {
          const readingSubs = await readingRes.json();
          const readingUnseenIds = readingSubs
            .filter((sub) => sub.feedback && !sub.feedbackSeen)
            .map((sub) => sub.id);

          if (readingUnseenIds.length > 0) {
            await fetch(apiPath("reading-submissions/mark-feedback-seen"), {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ ids: readingUnseenIds }),
            });
          }
        }
      } catch (err) {
        console.error("Failed to mark reading feedback as seen:", err);
      }

      // Mark Listening feedback as seen
      try {
        const listeningRes = await fetch(apiPath(`listening-submissions/user/${user.phone}`));
        if (listeningRes.ok) {
          const listeningSubs = await listeningRes.json();
          const listeningUnseenIds = listeningSubs
            .filter((sub) => sub.feedback && !sub.feedbackSeen)
            .map((sub) => sub.id);

          if (listeningUnseenIds.length > 0) {
            await fetch(apiPath("listening-submissions/mark-feedback-seen"), {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ ids: listeningUnseenIds }),
            });
          }
        }
      } catch (err) {
        console.error("Failed to mark listening feedback as seen:", err);
      }

      // Mark Cambridge feedback as seen
      try {
        const camRes = await fetch(apiPath(`cambridge/submissions/user/${user.phone}`));
        if (camRes.ok) {
          const camSubs = await camRes.json();
          const camUnseenIds = (Array.isArray(camSubs) ? camSubs : [])
            .filter((sub) => hasAnyVisibleCambridgeFeedback(sub) && !sub.feedbackSeen)
            .map((sub) => sub.id);

          if (camUnseenIds.length > 0) {
            await fetch(apiPath("cambridge/submissions/mark-feedback-seen"), {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ phone: user.phone, ids: camUnseenIds }),
            });
          }
        }
      } catch (err) {
        console.error("Failed to mark Cambridge feedback as seen:", err);
      }

      try {
        const gatewayRes = await fetch(apiPath(`gateway/submissions/user/${user.phone}`));
        if (gatewayRes.ok) {
          const gatewaySubs = await gatewayRes.json();
          const gatewayUnseenIds = (Array.isArray(gatewaySubs) ? gatewaySubs : [])
            .filter((sub) => hasAnyVisibleCambridgeFeedback(sub) && !sub.feedbackSeen)
            .map((sub) => sub.id);

          if (gatewayUnseenIds.length > 0) {
            await fetch(apiPath("gateway/submissions/mark-feedback-seen"), {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ phone: user.phone, ids: gatewayUnseenIds }),
            });
          }
        }
      } catch (err) {
        console.error("Failed to mark Gateway feedback as seen:", err);
      }

      try {
        const generalRes = await fetch(apiPath(`general/submissions/user/${user.phone}`));
        if (generalRes.ok) {
          const generalSubs = await generalRes.json();
          const generalUnseenIds = (Array.isArray(generalSubs) ? generalSubs : [])
            .filter((sub) => hasAnyVisibleCambridgeFeedback(sub) && !sub.feedbackSeen)
            .map((sub) => sub.id);

          if (generalUnseenIds.length > 0) {
            await fetch(apiPath("general/submissions/mark-feedback-seen"), {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ phone: user.phone, ids: generalUnseenIds }),
            });
          }
        }
      } catch (err) {
        console.error("Failed to mark General feedback as seen:", err);
      }

      try {
        await authFetch(apiPath("exam-levels/my-feedback/seen"), { method: "POST" });
      } catch (err) {
        console.error("Failed to mark Prepare feedback as seen:", err);
      }

      setWritingFeedbackCount(0);
      setReadingFeedbackCount(0);
      setListeningFeedbackCount(0);
      setCambridgeFeedbackCount(0);
      setGatewayFeedbackCount(0);
      setGeneralFeedbackCount(0);
      setPrepareFeedbackCount(0);
    } catch (err) {
      console.error("Failed to mark feedback as seen:", err);
    }
  };

  const handleNotificationClick = async () => {
    setAccountMenuVisible(false);
    setTaNotificationsOpen(false);
    try {
      await markFeedbackAsSeen();
      await fetchNotifications();
      navigate("/my-feedback");
    } catch (err) {
      console.error("Failed to handle notifications:", err);
    }
  };

  const handleLogout = async () => {
    setAccountMenuVisible(false);
    await logoutAuthSession();
    navigate('/login');
  };

  const ixHubPath = IX_HUB_PATH;
  const orangeHubPath = ORANGE_HUB_PATH;
  const generalHubPath = GENERAL_HUB_PATH;
  const gatewayHubPath = GATEWAY_HUB_PATH;

  const getPreferredMobileTab = () => {
    const pathname = String(location.pathname || "").toLowerCase();
    if (pathname.startsWith("/my-feedback")) return "feedback";
    if (pathname.startsWith("/games")) return "games";
    if (pathname.startsWith("/ta-assessment")) return "ta-handbook";
    if (pathname.startsWith("/profile")) return "account";
    return "tests";
  };

  const openMobileDrawer = () => {
    setTestsDropdownVisible(false);
    setMobileDrawerTab(getPreferredMobileTab());
    setMobileDrawerOpen(true);
  };

  const closeMobileDrawer = () => setMobileDrawerOpen(false);

  const toggleMobileDrawer = () => {
    if (mobileDrawerOpen) {
      closeMobileDrawer();
    } else {
      openMobileDrawer();
    }
  };

  if (!user) return null;

  const feedbackCount =
    writingFeedbackCount +
    readingFeedbackCount +
    listeningFeedbackCount +
    cambridgeFeedbackCount +
    gatewayFeedbackCount +
    generalFeedbackCount +
    prepareFeedbackCount;
  const totalNotifications = feedbackCount;
  const taAssessmentUnreadCount = taAssessmentNotifications.filter(
    (item) => item.isUnread
  ).length;
  const mobileNotificationCount = totalNotifications + taAssessmentUnreadCount;
  const pathname = String(location.pathname || "").toLowerCase();
  const platformParam = pathname.startsWith("/select-test")
    ? new URLSearchParams(location.search || "").get("platform")
    : null;
  const isIxCurrent =
    (pathname.startsWith("/select-test") && !["orange", "general", "gateway", "prepare"].includes(platformParam)) ||
    pathname.startsWith("/reading/") ||
    pathname.startsWith("/listening/") ||
    pathname.startsWith("/writing-test");
  const isOrangeCurrent =
    (pathname.startsWith("/select-test") && platformParam === "orange") ||
    pathname.startsWith("/cambridge/") ||
    pathname.startsWith("/pet-writing");
  const isGeneralCurrent =
    (pathname.startsWith("/select-test") && platformParam === "general") ||
    pathname.startsWith("/general/");
  const isGatewayCurrent =
    (pathname.startsWith("/select-test") && platformParam === "gateway") ||
    pathname.startsWith("/gateway/");
  const isPrepareCurrent = pathname.startsWith("/select-test") && platformParam === "prepare";
  const isFeedbackCurrent = pathname.startsWith("/my-feedback");
  const isProfileCurrent = pathname.startsWith("/profile");
  const isGamesCurrent = pathname.startsWith("/games");
  const isTaAssessmentCurrent = pathname.startsWith("/ta-assessment");
  const canTakeTaAssessment = user?.role === "student" && taAssessmentEligible;
  const isTestsCurrent = isIxCurrent || isOrangeCurrent || isGeneralCurrent || isGatewayCurrent || isPrepareCurrent
    || (pathname.startsWith("/exam-levels/") && !pathname.startsWith("/exam-levels/prepare"))
    || (pathname.startsWith("/prepare/") && !pathname.startsWith("/prepare/submissions"));

  const knownTestLevelCodes = new Set(["ix", "gateway", "orange", "general", "prepare"]);
  const testMenuItems = [
    { key: "ix", label: "IX", to: ixHubPath, iconName: "tests", active: isIxCurrent },
    { key: "gateway", label: "Gateway", to: gatewayHubPath, iconName: "tests", active: isGatewayCurrent },
    { key: "prepare", label: "Prepare", to: PREPARE_HUB_PATH, iconName: "tests", active: isPrepareCurrent },
    { key: "orange", label: "Orange", to: orangeHubPath, iconName: "cambridge", active: isOrangeCurrent },
    { key: "general", label: generalDisplayName, to: generalHubPath, iconName: "tests", active: isGeneralCurrent },
    ...examLevels
      .filter((level) => !knownTestLevelCodes.has(String(level.code || "").toLowerCase()))
      .map((level) => ({
        key: `exam-level-${level.code}`,
        label: level.name,
        to: `/exam-levels/${encodeURIComponent(level.code)}`,
        iconName: "tests",
        active: pathname.startsWith(`/exam-levels/${String(level.code).toLowerCase()}`),
      })),
  ];

  const mobileDrawerTabs = [
    { key: "tests", label: "Tests" },
    { key: "games", label: "Games" },
    ...(canTakeTaAssessment ? [{ key: "ta-handbook", label: "TA Handbook Test" }] : []),
    {
      key: "feedback",
      label: totalNotifications > 0 ? `My Feedback (${totalNotifications})` : "My Feedback",
    },
    { key: "account", label: "Account" },
  ];

  const renderTaNotifications = () =>
    canTakeTaAssessment ? (
      <div
        className="studentNavbar__taNotificationsWrap"
        ref={taNotificationsRef}
      >
        <button
          type="button"
          className="studentNavbar__taNotificationsButton"
          aria-label={`Thông báo TA${taAssessmentUnreadCount ? `, ${taAssessmentUnreadCount} chưa đọc` : ""}`}
          aria-expanded={taNotificationsOpen}
          onClick={() => {
            setAccountMenuVisible(false);
            setTaNotificationsOpen((open) => !open);
          }}
        >
          <span className="studentNavbar__notificationBell" aria-hidden="true">
            <NavIcon name="notifications" />
          </span>
          {taAssessmentUnreadCount ? (
            <span className="studentNavbar__taNotificationsCount">
              {taAssessmentUnreadCount}
            </span>
          ) : null}
        </button>
        {taNotificationsOpen ? (
          <section
            className="studentNavbar__taNotificationsPanel"
            aria-label="Thông báo bài làm TA"
          >
            <h2>Thông báo bài làm TA</h2>
            {taAssessmentNotifications.length ? (
              <div className="studentNavbar__taNotificationList">
                {taAssessmentNotifications.map((item) => (
                  <article
                    className={`studentNavbar__taNotification${
                      item.isUnread ? " studentNavbar__taNotification--unread" : ""
                    }`}
                    key={item.id}
                  >
                    <strong>
                      Lần {item.attemptNumber} · {item.passed ? "ĐẠT" : "CHƯA ĐẠT"}
                    </strong>
                    <span>
                      Điểm: {item.score}/{item.totalQuestions} (
                      {Number(item.percentage).toFixed(1)}%)
                    </span>
                    {item.managerReminderAt ? (
                      <span className="studentNavbar__taReminderMessage">
                        Quản lý nhắc anh/chị đọc lại Sổ tay Trợ giảng.
                      </span>
                    ) : null}
                    <div className="studentNavbar__taNotificationActions">
                      {item.isUnread ? (
                        <button
                          type="button"
                          onClick={() =>
                            void markTaAssessmentNotificationSeen(item.id)
                          }
                        >
                          Đánh dấu đã đọc
                        </button>
                      ) : null}
                      <Link
                        to="/ta-assessment"
                        onClick={() => setTaNotificationsOpen(false)}
                      >
                        {item.passed ? "Làm bài mới" : "Làm lại"}
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            ) : taNotificationError ? (
              <p className="studentNavbar__taNotificationError" role="alert">
                {taNotificationError}
              </p>
            ) : (
              <p className="studentNavbar__taNotificationEmpty">
                Chưa có thông báo bài làm TA.
              </p>
            )}
            {taNotificationError && taAssessmentNotifications.length ? (
              <p className="studentNavbar__taNotificationError" role="alert">
                {taNotificationError}
              </p>
            ) : null}
          </section>
        ) : null}
      </div>
    ) : null;

  const renderFeedbackButton = () => (
    <button
      type="button"
      className={`studentNavbar__notificationPill${totalNotifications > 0 ? " studentNavbar__notificationPill--active" : ""}${isFeedbackCurrent ? " studentNavbar__notificationPill--current" : ""}`}
      onClick={handleNotificationClick}
      title="My Feedback"
      aria-label={`My Feedback${totalNotifications ? `, ${totalNotifications} unread` : ""}`}
    >
      <span className="studentNavbar__notificationMain">
        <span className="studentNavbar__icon" aria-hidden="true">
          <NavIcon name="feedback" />
        </span>
        <span className="studentNavbar__label">My Feedback</span>
      </span>
      <span
        className={`studentNavbar__notificationBell${totalNotifications > 0 ? " studentNavbar__bell--shake" : ""}`}
        aria-hidden="true"
      >
        <NavIcon name="notifications" />
      </span>
      {totalNotifications > 0 ? (
        <span className="studentNavbar__notificationCount">{totalNotifications}</span>
      ) : null}
    </button>
  );

  const renderAccountDropdown = () => (
    <div className="studentNavbar__account" ref={accountDropdownRef}>
      <button
        type="button"
        className={`studentNavbar__user${
          isProfileCurrent || accountMenuVisible
            ? " studentNavbar__user--active"
            : ""
        }`}
        title={`Account: ${user.name}`}
        aria-label={`Account: ${user.name}`}
        aria-haspopup="menu"
        aria-expanded={accountMenuVisible}
        onClick={() => {
          setTaNotificationsOpen(false);
          setTestsDropdownVisible(false);
          setAccountMenuVisible((visible) => !visible);
        }}
      >
        <span className="studentNavbar__icon studentNavbar__icon--user" aria-hidden="true">
          <NavIcon name="user" />
        </span>
        <span className="studentNavbar__userName">{user.name}</span>
        <span className="studentNavbar__accountCaret" aria-hidden="true">
          <NavIcon name="chevron-down" />
        </span>
      </button>
      {accountMenuVisible ? (
        <div
          className="studentNavbar__accountMenu"
          role="menu"
          aria-label="Account menu"
        >
          <Link
            to="/profile"
            role="menuitem"
            className="studentNavbar__accountMenuItem"
            onClick={() => setAccountMenuVisible(false)}
          >
            <span className="studentNavbar__icon" aria-hidden="true">
              <NavIcon name="user" />
            </span>
            <span>Profile</span>
          </Link>
          <button
            type="button"
            role="menuitem"
            className="studentNavbar__accountLogout"
            onClick={handleLogout}
          >
            <span className="studentNavbar__icon" aria-hidden="true">
              <NavIcon name="logout" />
            </span>
            <span>Log Out</span>
          </button>
        </div>
      ) : null}
    </div>
  );

  const renderMobileQuickLink = (to, title, meta, iconName) => (
    <Link
      key={to}
      to={to}
      className="studentNavbar__mobileQuickLink"
      onClick={closeMobileDrawer}
    >
      <span className="studentNavbar__mobileQuickIcon" aria-hidden="true">
        <NavIcon name={iconName} />
      </span>
      <span className="studentNavbar__mobileQuickText">
        <span className="studentNavbar__mobileQuickTitle">{title}</span>
        <span className="studentNavbar__mobileQuickMeta">{meta}</span>
      </span>
    </Link>
  );

  const renderMobileTabs = (tabs, activeKey, onChange) => (
    <div className="studentNavbar__mobileTabs">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          type="button"
          className={`studentNavbar__mobileTab${
            activeKey === tab.key ? " studentNavbar__mobileTab--active" : ""
          }`}
          onClick={() => onChange(tab.key)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );

  const renderMobileTests = () => (
    <>
      <div className="studentNavbar__mobileMenuTop">
        <div className="studentNavbar__mobileMenuTitle">Tests</div>
        <div className="studentNavbar__mobileMenuHint">
          Choose a test level.
        </div>
      </div>
      <div className="studentNavbar__mobileMenuBody studentNavbar__mobileMenuBody--compact">
        <div className="studentNavbar__mobileSectionTitle">Test levels</div>
        <div className="studentNavbar__mobileQuickGrid">
          {testMenuItems.map((item) => renderMobileQuickLink(
            item.to,
            item.label,
            `Open ${item.label} tests`,
            item.iconName
          ))}
        </div>
      </div>
    </>
  );

  const renderMobileAccount = () => (
    <>
      <div className="studentNavbar__mobileMenuTop">
        <div className="studentNavbar__mobileMenuTitle">Account</div>
        <div className="studentNavbar__mobileMenuHint">Your profile and sign out.</div>
      </div>
      <div className="studentNavbar__mobileMenuBody studentNavbar__mobileMenuBody--compact">
        {renderMobileQuickLink(
          "/profile",
          "Profile",
          "Update your personal information and account details",
          "user"
        )}
        <button
          type="button"
          className="studentNavbar__mobileLogout"
          onClick={handleLogout}
        >
          <span className="studentNavbar__mobileQuickIcon" aria-hidden="true">
            <NavIcon name="logout" />
          </span>
          <span className="studentNavbar__mobileQuickText">
            <span className="studentNavbar__mobileQuickTitle">Log Out</span>
            <span className="studentNavbar__mobileQuickMeta">Sign out of your account</span>
          </span>
        </button>
      </div>
    </>
  );

  const renderMobileTaHandbook = () => (
    <>
      <div className="studentNavbar__mobileMenuTop">
        <div className="studentNavbar__mobileMenuTitle">TA Handbook Test</div>
        <div className="studentNavbar__mobileMenuHint">
          Xem kết quả, lời nhắc từ quản lý và tiếp tục bài đánh giá.
        </div>
      </div>
      <div className="studentNavbar__mobileMenuBody studentNavbar__mobileMenuBody--compact">
        {renderMobileQuickLink(
          "/ta-assessment",
          "Start TA Handbook Test",
          "Open your assessment",
          "tests"
        )}
        {taAssessmentNotifications.length ? (
          <div className="studentNavbar__taNotificationList">
            {taAssessmentNotifications.map((item) => (
              <article
                className={`studentNavbar__taNotification${
                  item.isUnread ? " studentNavbar__taNotification--unread" : ""
                }`}
                key={item.id}
              >
                <strong>
                  Lần {item.attemptNumber} · {item.passed ? "ĐẠT" : "CHƯA ĐẠT"}
                </strong>
                <span>
                  Điểm: {item.score}/{item.totalQuestions} (
                  {Number(item.percentage).toFixed(1)}%)
                </span>
                {item.managerReminderAt ? (
                  <span className="studentNavbar__taReminderMessage">
                    Quản lý nhắc anh/chị đọc lại Sổ tay Trợ giảng.
                  </span>
                ) : null}
                <div className="studentNavbar__taNotificationActions">
                  {item.isUnread ? (
                    <button
                      type="button"
                      onClick={() => void markTaAssessmentNotificationSeen(item.id)}
                    >
                      Đánh dấu đã đọc
                    </button>
                  ) : null}
                  <Link to="/ta-assessment" onClick={closeMobileDrawer}>
                    {item.passed ? "Làm bài mới" : "Làm lại"}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : taNotificationError ? (
          <p className="studentNavbar__taNotificationError" role="alert">
            {taNotificationError}
          </p>
        ) : (
          <p className="studentNavbar__mobileEmptyState">
            Chưa có thông báo bài làm TA.
          </p>
        )}
      </div>
    </>
  );

  const renderMobileFeedback = () => (
    <>
      <div className="studentNavbar__mobileMenuTop">
        <div className="studentNavbar__mobileMenuTitle">My Feedback</div>
        <div className="studentNavbar__mobileMenuHint">
          Track unseen feedback from one place on mobile.
        </div>
      </div>
      <div className="studentNavbar__mobileMenuBody studentNavbar__mobileMenuBody--compact">
        <div className="studentNavbar__mobileSummaryCard">
          <div className="studentNavbar__mobileSummaryRow">
            <span className="studentNavbar__mobileSummaryLabel">New feedback</span>
            <span className="studentNavbar__mobileSummaryValue">{feedbackCount}</span>
          </div>
        </div>

        <button
          type="button"
          className="studentNavbar__mobileQuickAction"
          onClick={async () => {
            closeMobileDrawer();
            await handleNotificationClick();
          }}
        >
          <span className="studentNavbar__mobileQuickIcon" aria-hidden="true">
            <NavIcon name="inbox" />
          </span>
          <span className="studentNavbar__mobileQuickText">
            <span className="studentNavbar__mobileQuickTitle">Open Feedback Center</span>
            <span className="studentNavbar__mobileQuickMeta">
              Mark notifications as seen and open My Feedback
            </span>
          </span>
        </button>

        {renderMobileQuickLink(
          "/my-feedback",
          "Open My Feedback",
          "Review all writing, reading, and Orange comments",
          "feedback"
        )}
      </div>
    </>
  );

  const renderMobileGames = () => (
    <>
      <div className="studentNavbar__mobileMenuTop">
        <div className="studentNavbar__mobileMenuTitle">Games</div>
        <div className="studentNavbar__mobileMenuHint">
          Play English games by level.
        </div>
      </div>
      <div className="studentNavbar__mobileMenuBody studentNavbar__mobileMenuBody--compact">
        {renderMobileQuickLink("/games", "Open Games", "Browse games by level", "cambridge")}
      </div>
    </>
  );

  const renderMobileDrawerContent = () => {
    if (mobileDrawerTab === "tests") return renderMobileTests();
    if (mobileDrawerTab === "games") return renderMobileGames();
    if (mobileDrawerTab === "ta-handbook") return renderMobileTaHandbook();
    if (mobileDrawerTab === "feedback") return renderMobileFeedback();
    if (mobileDrawerTab === "account") return renderMobileAccount();
    return renderMobileTests();
  };

  const mobileDrawer =
    mobileDrawerOpen && typeof document !== "undefined"
      ? createPortal(
          <>
            <button
              type="button"
              className="studentNavbar__drawerBackdrop"
              aria-label="Close navigation menu"
              onClick={closeMobileDrawer}
            />
            <aside className="studentNavbar__drawerPanel" role="dialog" aria-modal="true">
              <div className="studentNavbar__drawerHeader">
                <div className="studentNavbar__drawerBrand">
                  <img
                    src={hostPath("uploads/staredu.jpg")}
                    alt="Logo"
                    className="studentNavbar__drawerLogo"
                  />
                  <div className="studentNavbar__drawerBrandText">
                    <div className="studentNavbar__drawerBrandTitle">Student Navigation</div>
                    <div className="studentNavbar__drawerBrandMeta">
                      Clean mobile navigation for tests, feedback, and account actions
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  className="studentNavbar__drawerClose"
                  onClick={closeMobileDrawer}
                  aria-label="Close navigation menu"
                >
                  <NavIcon name="close" />
                </button>
              </div>

              {user?.role === "student" ? (
                <div className="studentNavbar__drawerXp"><XpChip /></div>
              ) : null}

              {renderMobileTabs(mobileDrawerTabs, mobileDrawerTab, setMobileDrawerTab)}

              <div key={mobileDrawerTab} className="studentNavbar__drawerContent studentNavbar__drawerStage">
                {renderMobileDrawerContent()}
              </div>
            </aside>
          </>,
          document.body
        )
      : null;

  if (isCompactMenu) {
    return (
      <nav className="studentNavbar studentNavbar--compact">
        <div className="studentNavbar__mobileBar">
          <Link to={ixHubPath} className="studentNavbar__logoLink" title="Test list">
            <img
              src={hostPath("uploads/staredu.jpg")}
              alt="Logo"
              className="studentNavbar__logo"
            />
          </Link>

          <div
            className="studentNavbar__mobileActions"
            role="group"
            aria-label="Account and notifications"
          >
            <button
              type="button"
              className="studentNavbar__mobileMenuButton"
              onClick={toggleMobileDrawer}
              aria-label={mobileDrawerOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileDrawerOpen}
            >
              <span
                className={`studentNavbar__hamburger${
                  mobileDrawerOpen ? " studentNavbar__hamburger--open" : ""
                }`}
                aria-hidden="true"
              >
                <span className="studentNavbar__hamburgerLine" />
                <span className="studentNavbar__hamburgerLine" />
                <span className="studentNavbar__hamburgerLine" />
              </span>
              <span className="studentNavbar__srOnly">
                {mobileDrawerOpen ? "Close menu" : "Open menu"}
              </span>
              {mobileNotificationCount > 0 && (
                <span className="studentNavbar__mobileMenuBadge">
                  {mobileNotificationCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {mobileDrawer}

        <style>
          {`
            @keyframes shake {
              0% { transform: rotate(0deg); }
              25% { transform: rotate(10deg); }
              50% { transform: rotate(-10deg); }
              75% { transform: rotate(10deg); }
              100% { transform: rotate(0deg); }
            }
          `}
        </style>
      </nav>
    );
  }

  return (
    <>
    <nav ref={navRef} className="studentNavbar">
      <div className="studentNavbar__left">
        <Link to={ixHubPath} className="studentNavbar__logoLink" title="Tests">
          <img
            src={hostPath("uploads/staredu.jpg")}
            alt="Logo"
            className="studentNavbar__logo"
          />
        </Link>
        <div className="studentNavbar__more studentNavbar__tests" ref={testsDropdownRef}>
          <button
            type="button"
            className={`studentNavbar__moreToggle studentNavbar__testsToggle${
              isTestsCurrent || testsDropdownVisible ? " studentNavbar__moreToggle--active" : ""
            }`}
            onClick={() => setTestsDropdownVisible((visible) => !visible)}
            title="Tests"
            aria-haspopup="menu"
            aria-expanded={testsDropdownVisible}
            aria-controls="student-navbar-tests-menu"
          >
            <span className="studentNavbar__icon" aria-hidden="true">
              <NavIcon name="tests" />
            </span>
            <span className="studentNavbar__label">Tests</span>
            <span className="studentNavbar__testsCaret" aria-hidden="true">⌄</span>
          </button>
          {testsDropdownVisible ? (
            <div
              id="student-navbar-tests-menu"
              className="studentNavbar__menu studentNavbar__testsMenu"
              role="menu"
              aria-label="Test levels"
            >
              {testMenuItems.map((item) => (
                <Link
                  key={item.key}
                  to={item.to}
                  role="menuitem"
                  aria-current={item.active ? "page" : undefined}
                  className={`studentNavbar__menuItem${item.active ? " studentNavbar__menuItem--active" : ""}`}
                  onClick={() => setTestsDropdownVisible(false)}
                >
                  <span className="studentNavbar__menuItemIcon" aria-hidden="true">
                    <NavIcon name={item.iconName} />
                  </span>
                  <span>{item.label}</span>
                </Link>
              ))}
            </div>
          ) : null}
        </div>
        <Link
          to="/games"
          className={`studentNavbar__link${isGamesCurrent ? " studentNavbar__link--active" : ""}`}
          title="Games"
          aria-current={isGamesCurrent ? "page" : undefined}
        >
          <span className="studentNavbar__icon" aria-hidden="true"><NavIcon name="cambridge" /></span>
          <span className="studentNavbar__label">Games</span>
        </Link>
        {canTakeTaAssessment ? (
          <Link
            to="/ta-assessment"
            className={`studentNavbar__link studentNavbar__link--taAssessment${isTaAssessmentCurrent ? " studentNavbar__link--active" : ""}`}
            title="TA Handbook Test"
            aria-current={isTaAssessmentCurrent ? "page" : undefined}
          >
            <span className="studentNavbar__icon" aria-hidden="true">
              <NavIcon name="tests" />
            </span>
            <span className="studentNavbar__label">TA Handbook Test</span>
          </Link>
        ) : null}
      </div>

      <div
        className="studentNavbar__right"
        role="group"
        aria-label="Account and notifications"
      >
        <XpChip />
        {renderTaNotifications()}
        {renderFeedbackButton()}
        {renderAccountDropdown()}
      </div>

      <style>
        {`
          @keyframes shake {
            0% { transform: rotate(0deg); }
            25% { transform: rotate(10deg); }
            50% { transform: rotate(-10deg); }
            75% { transform: rotate(10deg); }
            100% { transform: rotate(0deg); }
          }
        `}
      </style>
    </nav>
    <div
      className="studentNavbar__spacer"
      aria-hidden="true"
      style={{ height: desktopNavbarHeight }}
    />
    </>
  );
};

export default StudentNavbar;
