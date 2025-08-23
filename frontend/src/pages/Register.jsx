import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaUser, FaEnvelope, FaPhone, FaLock, FaCalendarAlt } from "react-icons/fa";

function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    phoneNumber: "",
    birthDate: "",
    agree: false,
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    if (form.password !== form.confirmPassword) {
      alert("Passwords don't match!");
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch("http://localhost:3000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: form.password,
          phoneNumber: form.phoneNumber,
          birthDate: form.birthDate,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        alert("Registration successful! Please login.");
        navigate("/login");
      } else {
        alert(data.message || "Registration failed. Please try again.");
      }
    } catch (error) {
      console.error("Registration error:", error);
      alert("Registration failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      minHeight: "100vh",
      backgroundColor: "#f8fafc",
      padding: "1rem",
      fontFamily: "'Inter', sans-serif",
    }}>
      <div style={{
        backgroundColor: "#ffffff",
        borderRadius: "12px",
        boxShadow: "0 10px 25px rgba(0, 0, 0, 0.08)",
        width: "100%",
        maxWidth: "480px",
        overflow: "hidden",
        margin: "0 1rem",
      }}>
        <div style={{
          padding: "2rem 2rem 1rem",
          textAlign: "center",
        }}>
          <h2 style={{
            fontSize: "1.75rem",
            fontWeight: "600",
            marginBottom: "0.5rem",
            color: "#1e293b",
          }}>Create Your Account</h2>
          <p style={{
            fontSize: "0.95rem",
            color: "#64748b",
            marginBottom: "0.5rem",
          }}>Join us today! Fill in your details to get started.</p>
        </div>

        <form onSubmit={handleSubmit} style={{
          padding: "0 2rem 2rem",
        }}>
          {/* Name Field */}
          <div style={{ marginBottom: "1.25rem" }}>
            <label style={{
              display: "block",
              marginBottom: "0.5rem",
              fontSize: "0.875rem",
              color: "#334155",
              fontWeight: "500",
              display: "flex",
              alignItems: "center",
            }}>
              <FaUser style={{
                marginRight: "0.5rem",
                color: "#64748b",
                fontSize: "0.9rem",
              }} />
              Full Name
            </label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              style={{
                width: "100%",
                padding: "0.875rem 1rem",
                borderRadius: "8px",
                border: "1px solid #e2e8f0",
                fontSize: "0.95rem",
                backgroundColor: "#ffffff",
                transition: "all 0.2s ease",
                color: "#1e293b",
                marginRight: "0.5rem",
              }}
            />
          </div>

          {/* Email Field */}
          <div style={{ marginBottom: "1.25rem" }}>
            <label style={{
              display: "block",
              marginBottom: "0.5rem",
              fontSize: "0.875rem",
              color: "#334155",
              fontWeight: "500",
              display: "flex",
              alignItems: "center",
            }}>
              <FaEnvelope style={{
                marginRight: "0.5rem",
                color: "#64748b",
                fontSize: "0.9rem",
              }} />
              Email Address
            </label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              required
              style={{
                width: "100%",
                padding: "0.875rem 1rem",
                borderRadius: "8px",
                border: "1px solid #e2e8f0",
                fontSize: "0.95rem",
                backgroundColor: "#ffffff",
                transition: "all 0.2s ease",
                color: "#1e293b",
                marginRight: "0.5rem",
              }}
            />
          </div>

          {/* Phone Field */}
          <div style={{ marginBottom: "1.25rem" }}>
            <label style={{
              display: "block",
              marginBottom: "0.5rem",
              fontSize: "0.875rem",
              color: "#334155",
              fontWeight: "500",
              display: "flex",
              alignItems: "center",
            }}>
              <FaPhone style={{
                marginRight: "0.5rem",
                color: "#64748b",
                fontSize: "0.9rem",
              }} />
              Phone Number
            </label>
            <input
              type="tel"
              name="phoneNumber"
              value={form.phoneNumber}
              onChange={handleChange}
              required
              style={{
                width: "100%",
                padding: "0.875rem 1rem",
                borderRadius: "8px",
                border: "1px solid #e2e8f0",
                fontSize: "0.95rem",
                backgroundColor: "#ffffff",
                transition: "all 0.2s ease",
                color: "#1e293b",
                marginRight: "0.5rem",
              }}
            />
          </div>

          {/* Password Field */}
          <div style={{ marginBottom: "1.25rem" }}>
            <label style={{
              display: "block",
              marginBottom: "0.5rem",
              fontSize: "0.875rem",
              color: "#334155",
              fontWeight: "500",
              display: "flex",
              alignItems: "center",
            }}>
              <FaLock style={{
                marginRight: "0.5rem",
                color: "#64748b",
                fontSize: "0.9rem",
              }} />
              Password
            </label>
            <div style={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
            }}>
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={form.password}
                onChange={handleChange}
                required
                style={{
                  width: "100%",
                  padding: "0.875rem 1rem",
                  borderRadius: "8px",
                  border: "1px solid #e2e8f0",
                  fontSize: "0.95rem",
                  backgroundColor: "#ffffff",
                  transition: "all 0.2s ease",
                  color: "#1e293b",
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  background: "none",
                  border: "none",
                  color: "#64748b",
                  fontSize: "0.8rem",
                  fontWeight: "500",
                  cursor: "pointer",
                  padding: "0.25rem 0.5rem",
                  borderRadius: "4px",
                  whiteSpace: "nowrap",
                  position: "absolute",
                  right: "0.75rem",
                }}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {/* Confirm Password Field */}
          <div style={{ marginBottom: "1.25rem" }}>
            <label style={{
              display: "block",
              marginBottom: "0.5rem",
              fontSize: "0.875rem",
              color: "#334155",
              fontWeight: "500",
              display: "flex",
              alignItems: "center",
            }}>
              <FaLock style={{
                marginRight: "0.5rem",
                color: "#64748b",
                fontSize: "0.9rem",
              }} />
              Confirm Password
            </label>
            <div style={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
            }}>
              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={handleChange}
                required
                style={{
                  width: "100%",
                  padding: "0.875rem 1rem",
                  borderRadius: "8px",
                  border: "1px solid #e2e8f0",
                  fontSize: "0.95rem",
                  backgroundColor: "#ffffff",
                  transition: "all 0.2s ease",
                  color: "#1e293b",
                }}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                style={{
                  background: "none",
                  border: "none",
                  color: "#64748b",
                  fontSize: "0.8rem",
                  fontWeight: "500",
                  cursor: "pointer",
                  padding: "0.25rem 0.5rem",
                  borderRadius: "4px",
                  whiteSpace: "nowrap",
                  position: "absolute",
                  right: "0.75rem",
                }}
              >
                {showConfirmPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {/* Birth Date Field */}
          <div style={{ marginBottom: "1.25rem" }}>
            <label style={{
              display: "block",
              marginBottom: "0.5rem",
              fontSize: "0.875rem",
              color: "#334155",
              fontWeight: "500",
              display: "flex",
              alignItems: "center",
            }}>
              <FaCalendarAlt style={{
                marginRight: "0.5rem",
                color: "#64748b",
                fontSize: "0.9rem",
              }} />
              Date of Birth
            </label>
            <input
              type="date"
              name="birthDate"
              value={form.birthDate}
              onChange={handleChange}
              required
              style={{
                width: "100%",
                padding: "0.875rem 1rem",
                borderRadius: "8px",
                border: "1px solid #e2e8f0",
                fontSize: "0.95rem",
                backgroundColor: "#ffffff",
                transition: "all 0.2s ease",
                color: form.birthDate ? '#1e293b' : '#94a3b8',
                marginRight: "0.5rem",
              }}
            />
          </div>

          {/* Terms Checkbox */}
          <div style={{
            display: "flex",
            alignItems: "flex-start",
            margin: "1.5rem 0",
          }}>
            <input
              type="checkbox"
              name="agree"
              checked={form.agree}
              onChange={handleChange}
              required
              style={{
                marginRight: "0.75rem",
                marginTop: "0.2rem",
                width: "1.1rem",
                height: "1.1rem",
                accentColor: "#4f46e5",
              }}
              id="termsCheckbox"
            />
            <label htmlFor="termsCheckbox" style={{
              fontSize: "0.875rem",
              color: "#64748b",
              lineHeight: "1.4",
            }}>
              I agree to the <Link to="/terms" style={{
                color: "#4f46e5",
                textDecoration: "none",
                fontWeight: "500",
              }}>Terms & Conditions</Link> and <Link to="/privacy" style={{
                color: "#4f46e5",
                textDecoration: "none",
                fontWeight: "500",
              }}>Privacy Policy</Link>
            </label>
          </div>

          {/* Submit Button */}
          <button 
            type="submit" 
            style={{ 
              width: "100%",
              padding: "0.875rem",
              color: "white",
              borderRadius: "8px",
              border: "none",
              fontSize: "1rem",
              fontWeight: "500",
              cursor: "pointer",
              transition: "all 0.2s ease",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: "0.5rem",
              backgroundColor: isLoading ? '#a5b4fc' : '#4f46e5',
              cursor: isLoading ? 'not-allowed' : 'pointer'
            }}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <span style={{
                  display: "inline-block",
                  width: "1rem",
                  height: "1rem",
                  border: "2px solid rgba(255,255,255,0.3)",
                  borderRadius: "50%",
                  borderTopColor: "#fff",
                  animation: "spin 1s linear infinite",
                }}></span>
                Processing...
              </>
            ) : (
              'Create Account'
            )}
          </button>

          {/* Login Prompt */}
          <div style={{
            textAlign: "center",
            marginTop: "1.5rem",
            fontSize: "0.875rem",
            color: "#64748b",
          }}>
            Already have an account? <Link to="/login" style={{
              color: "#4f46e5",
              textDecoration: "none",
              fontWeight: "500",
            }}>Sign in</Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Register;