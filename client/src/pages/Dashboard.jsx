import { useState, useEffect, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import {
  createRoom,
  joinRoom,
  getMyRooms,
  deleteRoomApi,
  deleteAllRoomsApi,
} from "../services/api";
import { useToast } from "../components/Toast";
import {
  Plus,
  LogOut,
  Users,
  ArrowRight,
  Clock,
  X,
  ChevronDown,
  Layout,
  Loader2,
  AlertCircle,
} from "lucide-react";
import Logo from "../components/Logo";

const t = {
  bg: "#0F1115",
  surface: "#161920",
  elevated: "#1C2029",
  border: "#262A34",
  borderHover: "#353B48",
  text1: "#F1F5F9",
  text2: "#94A3B8",
  text3: "#64748B",
  accent: "#10B981",
  accentDark: "#059669",
  accentSoft: "rgba(16,185,129,0.12)",
};

const Container = ({ children, style = {}, className = "" }) => (
  <div
    className={className}
    style={{
      width: "100%",
      maxWidth: "1120px",
      marginInline: "auto",
      paddingInline: "24px",
      boxSizing: "border-box",
      ...style,
    }}
  >
    {children}
  </div>
);

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [isJoiningParam, setIsJoiningParam] = useState(false);
  const [roomCode, setRoomCode] = useState("");
  const [error, setError] = useState("");
  const [currentTime, setCurrentTime] = useState(new Date());
  const [recentRooms, setRecentRooms] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  const [isCreating, setIsCreating] = useState(false);
  const [isJoiningSession, setIsJoiningSession] = useState(false);
  const [activeProcessSuccess, setActiveProcessSuccess] = useState(false);

  const isNavigating = isCreating || isJoiningSession;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    getMyRooms().then(setRecentRooms).catch(() => {});
  }, []);

  const greeting = (() => {
    const h = currentTime.getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  })();

  const timeString = currentTime.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
  const dateString = currentTime.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
  const firstName = user?.name?.split(" ")[0] || "there";

  const handleCreateRoom = async () => {
    try {
      setIsCreating(true);
      setError("");
      const room = await createRoom();
      setActiveProcessSuccess(true);
      setTimeout(() => {
        navigate(`/room/${room.roomId}`);
      }, 300);
    } catch {
      setIsCreating(false);
      toast.error("Failed to create room");
    }
  };

  const handleJoinRoom = async (e) => {
    e.preventDefault();
    if (!roomCode.trim()) return;
    try {
      setIsJoiningSession(true);
      setError("");
      const room = await joinRoom(roomCode);
      setActiveProcessSuccess(true);
      setTimeout(() => {
        navigate(`/room/${room.roomId}`);
      }, 300);
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to join room";
      setError(msg);
      toast.error(msg);
      setIsJoiningSession(false);
    }
  };

  const handleDeleteRoom = async (e, roomId) => {
    e.stopPropagation();
    try {
      await deleteRoomApi(roomId);
      setRecentRooms((prev) => prev.filter((r) => r.roomId !== roomId));
      toast.success("Room removed");
    } catch {
      toast.error("Failed to remove room");
    }
  };

  const handleDeleteAll = async () => {
    try {
      await deleteAllRoomsApi();
      setRecentRooms([]);
      toast.success("All rooms cleared");
    } catch {
      toast.error("Failed to clear rooms");
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100%",
        backgroundColor: t.bg,
        color: t.text1,
        fontFamily: "'Space Grotesk', system-ui, -apple-system, sans-serif",
      }}
    >
      {/* Navbar */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 40,
          width: "100%",
          backgroundColor: t.bg,
          borderBottom: `1px solid ${t.border}`,
        }}
      >
        <Container
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            height: "64px",
          }}
        >
          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            style={{
              display: "flex",
              alignItems: "center",
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: 0,
            }}
          >
            <Logo style={{ height: "30px", width: "auto" }} />
          </button>

          <div ref={dropdownRef} style={{ position: "relative" }}>
            <button
              type="button"
              onClick={() => setShowDropdown(!showDropdown)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                padding: "6px 10px 6px 6px",
                borderRadius: "6px",
                border: `1px solid ${showDropdown ? t.borderHover : t.border}`,
                backgroundColor: showDropdown ? t.elevated : t.surface,
                cursor: "pointer",
                transition: "border-color 150ms ease, background-color 150ms ease",
              }}
            >
              <img
                src={
                  user?.avatar ||
                  `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || "U")}&background=1C2029&color=F1F5F9&size=32`
                }
                alt={user?.name}
                style={{
                  width: "26px",
                  height: "26px",
                  borderRadius: "4px",
                  border: `1px solid ${t.border}`,
                }}
              />
              <span
                className="hidden sm:block"
                style={{ fontSize: "13px", fontWeight: 500, color: t.text1 }}
              >
                {user?.name}
              </span>
              <ChevronDown
                size={14}
                color={t.text3}
                style={{
                  transform: showDropdown ? "rotate(180deg)" : "rotate(0deg)",
                  transition: "transform 150ms ease",
                }}
              />
            </button>

            {showDropdown && (
              <div
                style={{
                  position: "absolute",
                  top: "calc(100% + 8px)",
                  right: 0,
                  width: "220px",
                  backgroundColor: t.surface,
                  border: `1px solid ${t.borderHover}`,
                  borderRadius: "8px",
                  padding: "8px",
                  zIndex: 50,
                }}
              >
                <div
                  style={{
                    padding: "8px 10px 12px",
                    marginBottom: "6px",
                    borderBottom: `1px solid ${t.border}`,
                  }}
                >
                  <div
                    style={{
                      fontSize: "13px",
                      fontWeight: 600,
                      color: t.text1,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {user?.name}
                  </div>
                  <div
                    style={{
                      fontSize: "12px",
                      color: t.text3,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      marginTop: "2px",
                    }}
                  >
                    {user?.email}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={logout}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "8px 10px",
                    borderRadius: "6px",
                    border: "none",
                    background: "transparent",
                    color: "#f87171",
                    fontSize: "13px",
                    fontWeight: 500,
                    cursor: "pointer",
                    transition: "background-color 150ms ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "rgba(239,68,68,0.1)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "transparent";
                  }}
                >
                  <LogOut size={14} /> Logout
                </button>
              </div>
            )}
          </div>
        </Container>
      </header>

      {/* Main Content */}
      <main style={{ paddingBlock: "48px 80px" }}>
        <Container>
          {/* Welcome Header (clean, no overlapping cursor overlay) */}
          <div style={{ marginBottom: "40px" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                marginBottom: "12px",
                color: t.text3,
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: "12px",
              }}
            >
              <Clock size={13} />
              <span>
                {dateString} · {timeString}
              </span>
            </div>
            <h1
              style={{
                fontSize: "clamp(28px, 4vw, 40px)",
                fontWeight: 700,
                lineHeight: 1.15,
                letterSpacing: "-0.02em",
                color: t.text1,
                marginBottom: "8px",
              }}
            >
              {greeting}, {firstName}
            </h1>
            <p style={{ fontSize: "15px", color: t.text2, maxWidth: "520px", lineHeight: 1.6 }}>
              Create a room or join an existing session with a 6-character code.
            </p>
          </div>

          {/* Error Banner */}
          {error && (
            <div
              style={{
                marginBottom: "24px",
                padding: "12px 16px",
                borderRadius: "6px",
                backgroundColor: "rgba(239,68,68,0.1)",
                border: "1px solid rgba(239,68,68,0.28)",
                fontSize: "13px",
                color: "#fca5a5",
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <AlertCircle size={15} />
              {error}
            </div>
          )}

          {/* Primary Action Cards */}
          <div
            className="grid grid-cols-1 md:grid-cols-2"
            style={{ gap: "16px", marginBottom: "48px" }}
          >
            {/* Create Room Card */}
            <button
              type="button"
              onClick={handleCreateRoom}
              disabled={isNavigating}
              style={{
                textAlign: "left",
                padding: "24px",
                borderRadius: "8px",
                border: `1px solid ${isCreating ? t.accent : t.border}`,
                backgroundColor: t.surface,
                cursor: isNavigating ? "wait" : "pointer",
                display: "flex",
                flexDirection: "column",
                minHeight: "196px",
                transition: "border-color 150ms ease, background-color 150ms ease",
              }}
              onMouseEnter={(e) => {
                if (!isNavigating) {
                  e.currentTarget.style.borderColor = t.accent;
                  e.currentTarget.style.backgroundColor = t.elevated;
                }
              }}
              onMouseLeave={(e) => {
                if (!isNavigating) {
                  e.currentTarget.style.borderColor = t.border;
                  e.currentTarget.style.backgroundColor = t.surface;
                }
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  width: "100%",
                  marginBottom: "20px",
                }}
              >
                <span
                  style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: "12px",
                    fontWeight: 500,
                    color: t.accent,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                >
                  {isCreating ? (
                    <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} />
                  ) : (
                    <Plus size={14} />
                  )}
                  {isCreating ? (activeProcessSuccess ? "Opening..." : "Creating...") : "new room"}
                </span>
                <ArrowRight size={16} color={t.text3} />
              </div>

              <h2
                style={{
                  fontSize: "20px",
                  fontWeight: 600,
                  color: t.text1,
                  marginBottom: "8px",
                  letterSpacing: "-0.01em",
                }}
              >
                New workspace
              </h2>
              <p style={{ fontSize: "14px", color: t.text2, lineHeight: 1.6 }}>
                Start a room with shared C++ / Python tabs, a synced whiteboard, voice, and chat.
              </p>
            </button>

            {/* Join Room Card */}
            <div
              onClick={!isJoiningParam && !isNavigating ? () => setIsJoiningParam(true) : undefined}
              style={{
                padding: "24px",
                borderRadius: "8px",
                border: `1px solid ${isJoiningParam || isJoiningSession ? t.accent : t.border}`,
                backgroundColor: t.surface,
                cursor: !isJoiningParam && !isNavigating ? "pointer" : "default",
                display: "flex",
                flexDirection: "column",
                minHeight: "196px",
                transition: "border-color 150ms ease, background-color 150ms ease",
              }}
              onMouseEnter={(e) => {
                if (!isJoiningParam && !isNavigating) {
                  e.currentTarget.style.borderColor = t.borderHover;
                  e.currentTarget.style.backgroundColor = t.elevated;
                }
              }}
              onMouseLeave={(e) => {
                if (!isJoiningParam && !isNavigating) {
                  e.currentTarget.style.borderColor = t.border;
                  e.currentTarget.style.backgroundColor = t.surface;
                }
              }}
            >
              {!isJoiningParam ? (
                <>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: "20px",
                    }}
                  >
                    <span
                      style={{
                        fontFamily: "'JetBrains Mono', monospace",
                        fontSize: "12px",
                        color: t.text2,
                      }}
                    >
                      join by code
                    </span>
                    <ArrowRight size={16} color={t.text3} />
                  </div>
                  <h2
                    style={{
                      fontSize: "20px",
                      fontWeight: 600,
                      color: t.text1,
                      marginBottom: "8px",
                      letterSpacing: "-0.01em",
                    }}
                  >
                    Join session
                  </h2>
                  <p style={{ fontSize: "14px", color: t.text2, lineHeight: 1.6 }}>
                    Enter a 6-character room code to open an existing session.
                  </p>
                </>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", height: "100%", gap: "16px" }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <span style={{ fontSize: "15px", fontWeight: 600, color: t.text1 }}>
                      Enter room code
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setIsJoiningParam(false);
                        setRoomCode("");
                        setError("");
                      }}
                      style={{
                        background: "transparent",
                        border: `1px solid ${t.border}`,
                        color: t.text2,
                        cursor: "pointer",
                        padding: "4px",
                        borderRadius: "4px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <X size={14} />
                    </button>
                  </div>

                  <form
                    onSubmit={handleJoinRoom}
                    style={{ display: "flex", flexDirection: "column", gap: "12px", marginTop: "auto" }}
                  >
                    <input
                      type="text"
                      value={roomCode}
                      onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                      placeholder="XXXXXX"
                      autoFocus
                      maxLength={6}
                      style={{
                        width: "100%",
                        boxSizing: "border-box",
                        padding: "12px 16px",
                        fontSize: "18px",
                        fontWeight: 600,
                        fontFamily: "'JetBrains Mono', monospace",
                        letterSpacing: "0.3em",
                        textAlign: "center",
                        color: t.text1,
                        backgroundColor: t.bg,
                        border: `1px solid ${t.borderHover}`,
                        borderRadius: "6px",
                        outline: "none",
                        textTransform: "uppercase",
                      }}
                      onFocus={(e) => {
                        e.currentTarget.style.borderColor = t.accent;
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = t.borderHover;
                      }}
                    />
                    <button
                      type="submit"
                      disabled={roomCode.length !== 6 || isJoiningSession}
                      style={{
                        width: "100%",
                        padding: "10px 16px",
                        fontSize: "14px",
                        fontWeight: 600,
                        color: roomCode.length === 6 ? "#0F1115" : t.text3,
                        backgroundColor: roomCode.length === 6 ? t.accent : t.elevated,
                        border: `1px solid ${roomCode.length === 6 ? t.accent : t.border}`,
                        borderRadius: "6px",
                        cursor: roomCode.length === 6 && !isJoiningSession ? "pointer" : "not-allowed",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "8px",
                      }}
                    >
                      {isJoiningSession ? (
                        <>
                          <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} />
                          Joining...
                        </>
                      ) : (
                        "Join session"
                      )}
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>

          {/* Recent Rooms */}
          <section>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "16px",
                paddingBottom: "12px",
                borderBottom: `1px solid ${t.border}`,
              }}
            >
              <h2 style={{ fontSize: "15px", fontWeight: 600, color: t.text1 }}>
                Recent rooms
              </h2>
              {recentRooms.length > 0 && (
                <button
                  type="button"
                  onClick={handleDeleteAll}
                  style={{
                    fontSize: "12px",
                    fontWeight: 500,
                    color: t.text2,
                    background: "transparent",
                    border: `1px solid ${t.border}`,
                    cursor: "pointer",
                    padding: "6px 12px",
                    borderRadius: "6px",
                    transition: "border-color 150ms ease, color 150ms ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = "#f87171";
                    e.currentTarget.style.borderColor = "rgba(239,68,68,0.4)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = t.text2;
                    e.currentTarget.style.borderColor = t.border;
                  }}
                >
                  Clear history
                </button>
              )}
            </div>

            {recentRooms.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" style={{ gap: "16px" }}>
                {recentRooms.map((room) => {
                  const ago = (() => {
                    const mins = Math.floor((Date.now() - new Date(room.updatedAt)) / 60000);
                    if (mins < 1) return "Just now";
                    if (mins < 60) return `${mins}m ago`;
                    const hrs = Math.floor(mins / 60);
                    if (hrs < 24) return `${hrs}h ago`;
                    return `${Math.floor(hrs / 24)}d ago`;
                  })();

                  return (
                    <div
                      key={room.roomId}
                      onClick={() => navigate(`/room/${room.roomId}`)}
                      style={{
                        padding: "20px",
                        borderRadius: "8px",
                        cursor: "pointer",
                        border: `1px solid ${t.border}`,
                        backgroundColor: t.surface,
                        position: "relative",
                        display: "flex",
                        flexDirection: "column",
                        gap: "16px",
                        transition: "border-color 150ms ease, background-color 150ms ease",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = t.borderHover;
                        e.currentTarget.style.backgroundColor = t.elevated;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = t.border;
                        e.currentTarget.style.backgroundColor = t.surface;
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "flex-start",
                          justifyContent: "space-between",
                          gap: "12px",
                        }}
                      >
                        <div style={{ minWidth: 0 }}>
                          <div
                            style={{
                              fontSize: "15px",
                              fontWeight: 600,
                              color: t.text1,
                              marginBottom: "4px",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {room.name}
                          </div>
                          <span
                            style={{
                              fontSize: "12px",
                              fontFamily: "'JetBrains Mono', monospace",
                              color: t.text3,
                            }}
                          >
                            {room.roomId}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => handleDeleteRoom(e, room.roomId)}
                          title="Remove room"
                          style={{
                            width: "26px",
                            height: "26px",
                            borderRadius: "4px",
                            border: `1px solid ${t.border}`,
                            background: "transparent",
                            color: t.text3,
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.color = "#f87171";
                            e.currentTarget.style.borderColor = "rgba(239,68,68,0.4)";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.color = t.text3;
                            e.currentTarget.style.borderColor = t.border;
                          }}
                        >
                          <X size={13} />
                        </button>
                      </div>

                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          paddingTop: "12px",
                          borderTop: `1px solid ${t.border}`,
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                          <Users size={13} color={t.text3} />
                          <span style={{ fontSize: "12px", color: t.text2 }}>
                            {room.participants?.length || 0} active
                          </span>
                        </div>
                        <span
                          style={{
                            fontSize: "12px",
                            fontFamily: "'JetBrains Mono', monospace",
                            color: t.text3,
                          }}
                        >
                          {ago}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div
                style={{
                  padding: "48px 24px",
                  textAlign: "center",
                  borderRadius: "8px",
                  border: `1px dashed ${t.border}`,
                  backgroundColor: t.surface,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "12px",
                }}
              >
                <Layout size={24} color={t.text3} />
                <div style={{ fontSize: "15px", fontWeight: 600, color: t.text1 }}>
                  No workspaces yet
                </div>
                <p style={{ fontSize: "13px", color: t.text2, maxWidth: "320px" }}>
                  Create a new room or join an existing session to start collaborating.
                </p>
              </div>
            )}
          </section>
        </Container>
      </main>
    </div>
  );
}
