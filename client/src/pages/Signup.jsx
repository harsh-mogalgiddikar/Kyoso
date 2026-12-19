import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Logo from "../components/Logo";

const FormField = ({ id, type, name, label, value, isFocused, onChange, onFocus, onBlur }) => (
  <div>
    <label
      htmlFor={id}
      style={{
        display: "block",
        fontSize: "12px",
        fontWeight: 500,
        color: "#94A3B8",
        marginBottom: "6px",
      }}
    >
      {label}
    </label>
    <input
      id={id}
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      required
      onFocus={onFocus}
      onBlur={onBlur}
      style={{
        width: "100%",
        boxSizing: "border-box",
        padding: "10px 12px",
        fontSize: "14px",
        color: "#F1F5F9",
        backgroundColor: "#0F1115",
        border: `1px solid ${isFocused ? "#10B981" : "#262A34"}`,
        borderRadius: "6px",
        outline: "none",
        transition: "border-color 150ms ease",
      }}
    />
  </div>
);

function Signup() {
  const navigate = useNavigate();
  const { signup } = useAuth();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setLoading(true);
    const result = await signup(
      formData.name,
      formData.email,
      formData.password
    );
    if (result.success) {
      navigate("/dashboard");
    } else {
      setError(result.error);
    }
    setLoading(false);
  };

  const handleGoogleSignup = () => {
    window.location.href = `${import.meta.env.VITE_SERVER_URL}/api/auth/google`;
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{
        backgroundColor: "#0F1115",
        color: "#F1F5F9",
        padding: "24px",
        fontFamily: "'Space Grotesk', system-ui, -apple-system, sans-serif",
      }}
    >
      <div className="w-full" style={{ maxWidth: "400px" }}>
        <Link
          to="/"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            color: "#94A3B8",
            fontSize: "13px",
            marginBottom: "24px",
            textDecoration: "none",
            transition: "color 150ms ease",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = "#F1F5F9")}
          onMouseLeave={(e) => (e.currentTarget.style.color = "#94A3B8")}
        >
          <svg
            style={{ width: "16px", height: "16px" }}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
          </svg>
          Back to home
        </Link>

        <div
          style={{
            borderRadius: "8px",
            padding: "32px",
            border: "1px solid #262A34",
            backgroundColor: "#161920",
          }}
        >
          <div style={{ marginBottom: "28px" }}>
            <div style={{ marginBottom: "20px" }}>
              <Logo style={{ height: "32px", width: "auto" }} />
            </div>
            <h1
              style={{
                fontSize: "22px",
                fontWeight: 700,
                color: "#F1F5F9",
                letterSpacing: "-0.02em",
                marginBottom: "6px",
              }}
            >
              Create account
            </h1>
            <p style={{ fontSize: "14px", color: "#94A3B8" }}>
              Start working in shared Kyōsō rooms
            </p>
          </div>

          {error && (
            <div
              style={{
                marginBottom: "20px",
                padding: "12px 14px",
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
              <svg
                style={{ width: "16px", height: "16px", flexShrink: 0 }}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              {error}
            </div>
          )}

          <button
            onClick={handleGoogleSignup}
            type="button"
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "10px",
              padding: "11px 16px",
              fontSize: "14px",
              fontWeight: 500,
              color: "#F1F5F9",
              borderRadius: "6px",
              border: "1px solid #262A34",
              backgroundColor: "#0F1115",
              cursor: "pointer",
              marginBottom: "20px",
              transition: "border-color 150ms ease, background-color 150ms ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "#353B48";
              e.currentTarget.style.backgroundColor = "#1C2029";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "#262A34";
              e.currentTarget.style.backgroundColor = "#0F1115";
            }}
          >
            <svg style={{ width: "18px", height: "18px" }} viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Continue with Google
          </button>

          <div style={{ position: "relative", marginBottom: "20px" }}>
            <div
              style={{
                position: "absolute",
                top: "50%",
                left: 0,
                right: 0,
                height: "1px",
                backgroundColor: "#262A34",
              }}
            />
            <div style={{ position: "relative", display: "flex", justifyContent: "center" }}>
              <span
                style={{
                  padding: "0 12px",
                  fontSize: "12px",
                  fontFamily: "'JetBrains Mono', monospace",
                  color: "#64748B",
                  backgroundColor: "#161920",
                }}
              >
                or
              </span>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "14px",
                marginBottom: "12px",
              }}
            >
              <FormField
                id="signup-name"
                type="text"
                name="name"
                label="Full name"
                value={formData.name}
                isFocused={focused === "name"}
                onChange={handleChange}
                onFocus={() => setFocused("name")}
                onBlur={() => setFocused("")}
              />
              <FormField
                id="signup-email"
                type="email"
                name="email"
                label="Email"
                value={formData.email}
                isFocused={focused === "email"}
                onChange={handleChange}
                onFocus={() => setFocused("email")}
                onBlur={() => setFocused("")}
              />
              <FormField
                id="signup-password"
                type="password"
                name="password"
                label="Password"
                value={formData.password}
                isFocused={focused === "password"}
                onChange={handleChange}
                onFocus={() => setFocused("password")}
                onBlur={() => setFocused("")}
              />
              <FormField
                id="signup-confirm"
                type="password"
                name="confirmPassword"
                label="Confirm password"
                value={formData.confirmPassword}
                isFocused={focused === "confirmPassword"}
                onChange={handleChange}
                onFocus={() => setFocused("confirmPassword")}
                onBlur={() => setFocused("")}
              />
            </div>

            <p style={{ fontSize: "12px", color: "#64748B", marginBottom: "20px" }}>
              Minimum 6 characters
            </p>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%",
                padding: "11px 16px",
                fontSize: "14px",
                fontWeight: 600,
                color: "#0F1115",
                borderRadius: "6px",
                border: "1px solid #10B981",
                cursor: loading ? "wait" : "pointer",
                backgroundColor: loading ? "#059669" : "#10B981",
                opacity: loading ? 0.75 : 1,
                transition: "background-color 150ms ease, border-color 150ms ease",
              }}
              onMouseEnter={(e) => {
                if (!loading) {
                  e.currentTarget.style.backgroundColor = "#059669";
                  e.currentTarget.style.borderColor = "#059669";
                }
              }}
              onMouseLeave={(e) => {
                if (!loading) {
                  e.currentTarget.style.backgroundColor = "#10B981";
                  e.currentTarget.style.borderColor = "#10B981";
                }
              }}
            >
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>

          <div style={{ textAlign: "center", marginTop: "24px" }}>
            <p style={{ fontSize: "13px", color: "#94A3B8" }}>
              Already have an account?{" "}
              <Link
                to="/login"
                style={{
                  color: "#10B981",
                  fontWeight: 500,
                  textDecoration: "none",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "#34D399")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "#10B981")}
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Signup;
