
import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import {
  Bell,
  UserCircle,
  ShieldCheck,
  CloudSun,
  Check,
  CheckCheck,
  Settings,
  LayoutDashboard,
  Cloud,
  X,
  ChevronDown,
  Users,
  Activity,
  LogOut,
} from "lucide-react";

import "./Header.css";

const defaultNotifications = [
  {
    id: 1,
    title: "System Online",
    message: "RouteWise system is running successfully.",
    time: "System",
    read: false,
    icon: "system",
  },
  {
    id: 2,
    title: "Weather Monitoring",
    message: "Weather monitoring is ready.",
    time: "Weather",
    read: false,
    icon: "weather",
  },
];

function Header() {
  const location = useLocation();
  const navigate = useNavigate();

  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const notificationRef = useRef(null);
  const profileRef = useRef(null);

  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem("routewise_notifications");
      return saved ? JSON.parse(saved) : defaultNotifications;
    } catch {
      return defaultNotifications;
    }
  });

  const unreadCount = notifications.filter(
    (notification) => !notification.read
  ).length;

  const pageDetails = {
    "/": {
      title: "Dashboard Overview",
      description: "Monitor routes, weather conditions and transportation safety.",
    },
    "/route-planning": {
      title: "Route Planning",
      description: "Plan smarter routes with weather-aware intelligence.",
    },
    "/weather-monitor": {
      title: "Weather Monitoring",
      description: "Track weather conditions and identify route risks.",
    },
    "/settings": {
      title: "Settings",
      description: "Manage your preferences and notification settings.",
    },
    "/admin/users": {
      title: "User Management",
      description: "Manage platform users and access information.",
    },
    "/admin/system": {
      title: "System Status",
      description: "Monitor RouteWise platform connectivity.",
    },
  };

  const currentPage = pageDetails[location.pathname] || pageDetails["/"];

  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setShowNotifications(false);
      }

      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setShowProfile(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  useEffect(() => {
    const updateNotifications = () => {
      try {
        const saved = localStorage.getItem("routewise_notifications");
        if (saved) {
          setNotifications(JSON.parse(saved));
        }
      } catch (error) {
        console.error("Notification loading error:", error);
      }
    };

    window.addEventListener(
      "routewise-notifications-updated",
      updateNotifications
    );

    window.addEventListener("storage", updateNotifications);

    return () => {
      window.removeEventListener(
        "routewise-notifications-updated",
        updateNotifications
      );

      window.removeEventListener("storage", updateNotifications);
    };
  }, []);

  const toggleNotifications = () => {
    setShowNotifications((previous) => !previous);
    setShowProfile(false);
  };

  const toggleProfile = () => {
    setShowProfile((previous) => !previous);
    setShowNotifications(false);
  };

  const markAsRead = (id) => {
    setNotifications((previous) => {
      const updated = previous.map((notification) =>
        notification.id === id
          ? { ...notification, read: true }
          : notification
      );

      localStorage.setItem(
        "routewise_notifications",
        JSON.stringify(updated)
      );

      return updated;
    });
  };

  const markAllAsRead = () => {
    setNotifications((previous) => {
      const updated = previous.map((notification) => ({
        ...notification,
        read: true,
      }));

      localStorage.setItem(
        "routewise_notifications",
        JSON.stringify(updated)
      );

      return updated;
    });
  };

  const openPage = (path) => {
    navigate(path);
    setShowProfile(false);
    setShowNotifications(false);
  };

  const getNotificationIcon = (type) => {
    if (type === "weather") return <Cloud size={17} />;
    if (type === "route") return <LayoutDashboard size={17} />;
    return <ShieldCheck size={17} />;
  };

  const handleLogout = () => {
    const confirmed = window.confirm(
      "Are you sure you want to leave the RouteWise dashboard?"
    );

    if (confirmed) {
      setShowProfile(false);
      navigate("/");
    }
  };

  return (
    <header className="top-header">
      <div className="header-left">
        <div className="header-brand-icon">
          <CloudSun size={23} />
        </div>

        <div className="header-title">
          <h3>{currentPage.title}</h3>
          <p>{currentPage.description}</p>
        </div>
      </div>

      <div className="header-right">
        <div className="header-system-status">
          <span className="online-dot"></span>
          System Online
        </div>

        {/* Notifications */}
        <div className="header-dropdown-wrapper" ref={notificationRef}>
          <button
            type="button"
            className={`header-notification ${showNotifications ? "active" : ""}`}
            onClick={toggleNotifications}
            aria-label="Notifications"
          >
            <Bell size={19} />

            {unreadCount > 0 && (
              <span className="notification-count">{unreadCount}</span>
            )}
          </button>

          {showNotifications && (
            <div className="notification-dropdown">
              <div className="dropdown-heading">
                <div>
                  <h4>Notifications</h4>
                  <p>
                    {unreadCount > 0
                      ? `${unreadCount} unread notifications`
                      : "You're all caught up"}
                  </p>
                </div>

                <button
                  className="dropdown-close"
                  onClick={() => setShowNotifications(false)}
                  aria-label="Close notifications"
                >
                  <X size={17} />
                </button>
              </div>

              <div className="notification-list">
                {notifications.length > 0 ? (
                  notifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={`notification-item ${
                        notification.read ? "read" : "unread"
                      }`}
                    >
                      <div className="notification-icon">
                        {getNotificationIcon(notification.icon)}
                      </div>

                      <div className="notification-content">
                        <h5>{notification.title}</h5>
                        <p>{notification.message}</p>
                        <span>{notification.time}</span>
                      </div>

                      {!notification.read && (
                        <button
                          className="notification-read-btn"
                          onClick={() => markAsRead(notification.id)}
                          title="Mark as read"
                        >
                          <Check size={16} />
                        </button>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="notification-empty">
                    <Bell size={25} />
                    <p>No notifications available</p>
                  </div>
                )}
              </div>

              <div className="notification-footer">
                <button
                  onClick={markAllAsRead}
                  disabled={unreadCount === 0}
                >
                  <CheckCheck size={15} />
                  Mark all as read
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Admin Profile */}
        <div className="header-dropdown-wrapper" ref={profileRef}>
          <button
            type="button"
            className={`header-profile ${showProfile ? "active" : ""}`}
            onClick={toggleProfile}
            aria-label="Admin profile"
          >
            <div className="profile-avatar">
              <UserCircle size={25} />
            </div>

            <div className="profile-details">
              <span className="profile-name">Admin</span>
              <span className="profile-role">
                <ShieldCheck size={12} />
                Administrator
              </span>
            </div>

            <ChevronDown size={15} className="profile-chevron" />
          </button>

          {showProfile && (
            <div className="profile-dropdown">
              <div className="profile-dropdown-header">
                <div className="profile-large-avatar">
                  <UserCircle size={30} />
                </div>

                <div>
                  <h4>Admin</h4>
                  <p>Administrator</p>
                </div>
              </div>

              <div className="profile-dropdown-divider"></div>

              <button
                className="profile-menu-item"
                onClick={() => openPage("/")}
              >
                <LayoutDashboard size={17} />
                Dashboard
              </button>

              <button
                className="profile-menu-item"
                onClick={() => openPage("/settings")}
              >
                <Settings size={17} />
                Settings
              </button>

              <button
                className="profile-menu-item"
                onClick={() => openPage("/admin/users")}
              >
                <Users size={17} />
                User Management
              </button>

              <button
                className="profile-menu-item"
                onClick={() => openPage("/admin/system")}
              >
                <Activity size={17} />
                System Status
              </button>

              <div className="profile-dropdown-divider"></div>

              <button
                className="profile-menu-item logout-menu-item"
                onClick={handleLogout}
              >
                <LogOut size={17} />
                Exit Dashboard
              </button>

              <div className="profile-dropdown-footer">
                <ShieldCheck size={15} />
                Admin Access
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;


