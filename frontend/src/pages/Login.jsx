import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaUserCircle, FaLock, FaEnvelope, FaEye, FaEyeSlash } from "react-icons/fa";
import config from "../config";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [shake, setShake] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const rememberedEmail = localStorage.getItem("rememberedEmail");
    if (rememberedEmail) {
      setEmail(rememberedEmail);
      setRememberMe(true);
    }
  }, []);

  const showNotification = (message, type) => {
    alert(`${type}: ${message}`);
  };

  const triggerErrorAnimation = () => {
    setShake(true);
    setTimeout(() => setShake(false), 500);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch(`${config.API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (data.token) {
        const storage = rememberMe ? localStorage : sessionStorage;
        storage.setItem("token", data.token);
        storage.setItem("userId", data.userId);
        storage.setItem("username", data.username);
        storage.setItem("role", data.role);
        storage.setItem("profileImage", data.profileImage || "/default-avatar.jpg");

        if (rememberMe) {
          localStorage.setItem("rememberedEmail", email);
        } else {
          localStorage.removeItem("rememberedEmail");
        }

        showNotification("Login successful!", "success");

        setTimeout(() => {
          if (data.role === "admin") {
            navigate("/admin/dashboard");
          } else if (data.role === "author") {
            navigate("/author/create");
          } else {
            navigate("/");
          }
        }, 1500);
      } else {
        showNotification("Invalid email or password", "error");
        triggerErrorAnimation();
        setIsLoading(false);
      }
    } catch (error) {
      console.error("Login error:", error);
      showNotification("An error occurred during login. Please try again.", "error");
      triggerErrorAnimation();
      setIsLoading(false);
    }
  };

  // Animation keyframes as JavaScript object
  const keyframes = {
    shake: {
      "0%, 100%": { transform: "translateX(0)" },
      "20%, 60%": { transform: "translateX(-10px)" },
      "40%, 80%": { transform: "translateX(10px)" },
    },
    spin: {
      to: { transform: "rotate(360deg)" },
    },
  };

  return (
    <div style={{
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      minHeight: "100vh",
      background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
      padding: "20px",
    }}>
      <div style={{
        background: "white",
        borderRadius: "16px",
        boxShadow: "0 10px 30px rgba(0, 0, 0, 0.1)",
        padding: "40px",
        width: "100%",
        maxWidth: "450px",
        transition: "all 0.3s ease",
        ...(shake ? {
          animation: "shake 0.5s",
          "@keyframes shake": keyframes.shake,
        } : {}),
      }}>
        <div style={{
          textAlign: "center",
          marginBottom: "30px",
        }}>
          <FaUserCircle style={{
            fontSize: "64px",
            color: "#4a6cf7",
            marginBottom: "15px",
          }} />
          <h2 style={{
            color: "#2d3748",
            fontSize: "24px",
            marginBottom: "8px",
          }}>Welcome Back</h2>
          <p style={{
            color: "#718096",
            fontSize: "14px",
          }}>Please login to access your account</p>
        </div>

        <form onSubmit={handleSubmit} style={{
          display: "flex",
          flexDirection: "column",
          gap: "20px",
        }}>
          <div style={{
            display: "flex",
            flexDirection: "column",
            gap: "8px",
          }}>
            <label htmlFor="email" style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              color: "#4a5568",
              fontWeight: "500",
              fontSize: "14px",
            }}>
              <FaEnvelope style={{ color: "#a0aec0" }} />
              Email Address
            </label>
            <input
             id="email"
              type="email"
              value={email}
              placeholder="your@email.com"
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="username"
              style={{
                padding: "14px 16px",
                border: "1px solid #e2e8f0",
                borderRadius: "8px",
                fontSize: "14px",
                transition: "all 0.2s",
                backgroundColor: "#ffffff", // White background
                color: "#000000", // Black text
              }}
            />
          </div>

          <div style={{
            display: "flex",
            flexDirection: "column",
            gap: "8px",
            position: "relative",
          }}>
            <label htmlFor="password" style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              color: "#4a5568",
              fontWeight: "500",
              fontSize: "14px",
            }}>
              <FaLock style={{ color: "#a0aec0" }} />
              Password
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                style={{
                  position: "absolute",
                  right: "10px",
                  top: "0",
                  background: "none",
                  border: "none",
                  color: "#a0aec0",
                  cursor: "pointer",
                  padding: "5px",
                }}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </label>
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              value={password}
              placeholder="Enter your password"
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              style={{
                padding: "14px 16px",
                border: "1px solid #e2e8f0",
                borderRadius: "8px",
                fontSize: "14px",
                transition: "all 0.2s",
                backgroundColor: "#ffffff", // White background
                color: "#000000", // Black text
              }}
            />
          </div>

          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: "14px",
          }}>
            <label style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              color: "#4a5568",
              cursor: "pointer",
              position: "relative",
            }}>
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                style={{
                  position: "absolute",
                  opacity: "0",
                  cursor: "pointer",
                }}
              />
              <span style={{
                height: "16px",
                width: "16px",
                border: "1px solid #cbd5e0",
                borderRadius: "4px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                ...(rememberMe ? {
                  backgroundColor: "#4a6cf7",
                  borderColor: "#4a6cf7",
                } : {}),
              }}>
                {rememberMe && (
                  <span style={{
                    display: "block",
                    width: "4px",
                    height: "8px",
                    border: "solid white",
                    borderWidth: "0 2px 2px 0",
                    transform: "rotate(45deg)",
                  }}></span>
                )}
              </span>
              Remember me
            </label>
            <Link to="/forgot-password" style={{
              color: "#4a6cf7",
              textDecoration: "none",
              transition: "color 0.2s",
            }}>
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            style={{
              background: "#4a6cf7",
              color: "white",
              border: "none",
              borderRadius: "8px",
              padding: "14px",
              fontSize: "16px",
              fontWeight: "600",
              cursor: "pointer",
              transition: "all 0.2s",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: "8px",
              ...(isLoading ? {
                background: "#cbd5e0",
                cursor: "not-allowed",
              } : {}),
              ":hover": !isLoading ? {
                background: "#3b5bdb",
              } : {},
            }}
          >
            {isLoading ? (
              <>
                <span style={{
                  width: "16px",
                  height: "16px",
                  border: "2px solid rgba(255, 255, 255, 0.3)",
                  borderRadius: "50%",
                  borderTopColor: "white",
                  animation: "spin 1s ease-in-out infinite",
                  "@keyframes spin": keyframes.spin,
                }}></span>
                Logging in...
              </>
            ) : (
              "Login"
            )}
          </button>
        </form>

        <div style={{
          textAlign: "center",
          marginTop: "20px",
          color: "#718096",
          fontSize: "14px",
        }}>
          <p>
            Don't have an account?{" "}
            <Link to="/register" style={{
              color: "#4a6cf7",
              textDecoration: "none",
              fontWeight: "500",
            }}>
              Sign up now
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;