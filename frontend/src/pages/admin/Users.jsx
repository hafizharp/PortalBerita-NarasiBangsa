import React, { useState, useEffect, useMemo } from "react";
import Sidebar from "./AdminSidebar";
import config from "../../config";

import {
  FiSearch,
  FiUser,
  FiCheckCircle,
  FiShield,
  FiUserX,
  FiTrash2,
  FiEdit,
  FiChevronLeft,
  FiChevronRight,
} from "react-icons/fi";

const Users = () => {
  const [users, setUsers] = useState([]);
  const [editingUserId, setEditingUserId] = useState(null);
  const [editedRole, setEditedRole] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All Roles");

  const usersPerPage = 10;

  // Statistik user
  const [userStats, setUserStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    admins: 0,
    authors: 0,
  });

  const token = localStorage.getItem("token") || sessionStorage.getItem("token");
  const authHeaders = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token]);

  // Fetch users dari backend
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const query = new URLSearchParams({
          page: currentPage,
          limit: usersPerPage,
          role: roleFilter,
          search: search,
        });

        const res = await fetch(`${config.API_BASE_URL}/api/admin/users?${query}`, {
          headers: authHeaders,
        });
        const data = await res.json();
        setUsers(data.users);
        setTotalUsers(data.total);

        // Hitung statistik sederhana dari data
        const adminCount = data.users.filter((u) => u.role.toLowerCase() === "admin").length;
        const authorCount = data.users.filter((u) => u.role.toLowerCase() === "author").length;
        const userCount = data.users.filter((u) => u.role.toLowerCase() === "user").length;

        setUserStats({
          totalUsers: data.total,
          activeUsers: userCount,
          admins: adminCount,
          authors: authorCount,
        });
      } catch (error) {
        console.error("Failed to fetch users:", error);
      }
    };

    fetchUsers();
  }, [currentPage, roleFilter, search, authHeaders]);

  // Delete user
  const handleDelete = async (id) => {
    try {
      await fetch(`${config.API_BASE_URL}/api/admin/users/${id}`, {
        method: "DELETE",
                headers: authHeaders,
              });
      setUsers(users.filter((user) => user.id !== id));
      setTotalUsers((prev) => prev - 1);
    } catch (error) {
      console.error("Failed to delete user:", error);
    }
  };

  // Edit role
  const handleEdit = (id, currentRole) => {
    setEditingUserId(id);
    setEditedRole(currentRole);
  };

  const handleSave = async (id) => {
    try {
      await fetch(`${config.API_BASE_URL}/api/admin/users/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", ...authHeaders },
        body: JSON.stringify({ role: editedRole }),
      });

      setUsers(
        users.map((user) =>
          user.id === id ? { ...user, role: editedRole } : user
        )
      );
      setEditingUserId(null);
      setEditedRole("");
    } catch (error) {
      console.error("Failed to update user:", error);
    }
  };

  // Pagination
  const totalPages = Math.ceil(totalUsers / usersPerPage);
  const pageNumbers = [];
  for (let i = 1; i <= Math.min(3, totalPages); i++) {
    pageNumbers.push(i);
  }

  return (
    <div style={{ display: "flex" }}>
      <Sidebar />
      <div
        style={{
          marginLeft: "256px",
          padding: "2rem",
          width: "calc(100% - 256px)",
        }}
      >
        <h1
          style={{
            fontSize: "1.5rem",
            fontWeight: "600",
            marginBottom: "0.5rem",
            color: "#1F2937",
          }}
        >
          User Management
        </h1>
        <p style={{ color: "#6B7280", marginBottom: "2rem" }}>
          Manage users, roles, and permissions
        </p>

        {/* User Stats */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: "1rem",
            marginBottom: "2rem",
          }}
        >
          <StatCard
            icon={<FiUser size={20} color="#3B82F6" />}
            title="Total Users"
            value={userStats.totalUsers.toLocaleString()}
            color="#3B82F6"
          />
          <StatCard
            icon={<FiCheckCircle size={20} color="#10B981" />}
            title="Users"
            value={userStats.activeUsers.toLocaleString()}
            color="#10B981"
          />
          <StatCard
            icon={<FiShield size={20} color="#8B5CF6" />}
            title="Admins"
            value={userStats.admins.toLocaleString()}
            color="#8B5CF6"
          />
          <StatCard
            icon={<FiUserX size={20} color="#F59E0B" />}
            title="Authors"
            value={userStats.authors.toLocaleString()}
            color="#F59E0B"
          />
        </div>

        {/* Search and Filters */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginBottom: "1.5rem",
            alignItems: "center",
          }}
        >
          <div style={{ position: "relative", width: "300px" }}>
            <FiSearch
              style={{
                position: "absolute",
                left: "12px",
                top: "50%",
                transform: "translateY(-50%)",
                color: "#9CA3AF",
              }}
            />
            <input
              type="text"
              placeholder="Search users..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: "100%",
                padding: "10px 12px 10px 40px",
                borderRadius: "8px",
                border: "1px solid #D1D5DB",
                fontSize: "14px",
                backgroundColor: "#F9FAFB",
                color: "#1F2937",
              }}
            />
          </div>
          <div style={{ display: "flex", gap: "12px" }}>
            <SelectBox
              options={["All Roles", "Admin", "Editor", "Author", "User"]}
              defaultValue="All Roles"
              onChange={(e) => setRoleFilter(e.target.value)}
            />
          </div>
        </div>

        {/* User List */}
        <div
          style={{
            backgroundColor: "#FFFFFF",
            borderRadius: "8px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
            overflow: "hidden",
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: "16px 24px",
              borderBottom: "1px solid #E5E7EB",
              display: "grid",
              gridTemplateColumns: "3fr 1fr 1fr 1fr",
              alignItems: "center",
              backgroundColor: "#F9FAFB",
            }}
          >
            <div style={{ fontWeight: "600", color: "#374151" }}>USER</div>
            <div style={{ fontWeight: "600", color: "#374151" }}>ROLE</div>
            <div style={{ fontWeight: "600", color: "#374151" }}>CREATED</div>
            <div style={{ fontWeight: "600", color: "#374151" }}>ACTIONS</div>
          </div>

          {/* User Rows */}
          {users.map((user) => (
            <div
              key={user.id}
              style={{
                padding: "16px 24px",
                borderBottom: "1px solid #E5E7EB",
                display: "grid",
                gridTemplateColumns: "3fr 1fr 1fr 1fr",
                alignItems: "center",
              }}
            >
              <div>
                <div style={{ fontWeight: "500", color: "#1F2937" }}>
                  {user.username}
                </div>
                <div
                  style={{
                    fontSize: "14px",
                    color: "#6B7280",
                    marginTop: "4px",
                  }}
                >
                  {user.email}
                </div>
              </div>
              <div>
                {editingUserId === user.id ? (
                  <select
                    value={editedRole}
                    onChange={(e) => setEditedRole(e.target.value)}
                    style={{
                      padding: "8px 12px",
                      borderRadius: "6px",
                      border: "1px solid #3B82F6",
                      fontSize: 14,
                    }}
                  >
                    <option value="Admin">Admin</option>
                    <option value="Editor">Editor</option>
                    <option value="Author">Author</option>
                    <option value="User">User</option>
                  </select>
                ) : (
                  <RoleBadge role={user.role} />
                )}
              </div>
              <div style={{ color: "#6B7280", fontSize: "14px" }}>
                {user.createdAt}
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                {editingUserId === user.id ? (
                  <>
                    <button
                      onClick={() => handleSave(user.id)}
                      style={{
                        padding: "8px 12px",
                        borderRadius: "6px",
                        border: "1px solid #3B82F6",
                        backgroundColor: "#3B82F6",
                        color: "white",
                      }}
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setEditingUserId(null)}
                      style={{
                        padding: "8px 12px",
                        borderRadius: "6px",
                        border: "1px solid #D1D5DB",
                        backgroundColor: "gold",
                        color: "#6B7280",
                      }}
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => handleEdit(user.id, user.role)}
                      style={{
                        padding: "8px 12px",
                        borderRadius: "6px",
                        border: "1px solid #D1D5DB",
                        backgroundColor: "#FFFFFF",
                        color: "#3B82F6",
                      }}
                    >
                      <FiEdit size={16} /> Edit
                    </button>
                    <button
                      onClick={() => handleDelete(user.id)}
                      style={{
                        padding: "8px 12px",
                        borderRadius: "6px",
                        border: "1px solid #FEE2E2",
                        backgroundColor: "#FEE2E2",
                        color: "#DC2626",
                      }}
                    >
                      <FiTrash2 size={16} /> Delete
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}

          {/* Pagination */}
          <div
            style={{
              padding: "16px 24px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              borderTop: "1px solid #E5E7EB",
              backgroundColor: "#F9FAFB",
            }}
          >
            <div style={{ color: "#6B7280", fontSize: "14px" }}>
              Showing {(currentPage - 1) * usersPerPage + 1}-
              {Math.min(currentPage * usersPerPage, totalUsers)} of{" "}
              {totalUsers} users
            </div>
            <div style={{ display: "flex", gap: "8px" }}>
              <button
                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              >
                <FiChevronLeft size={16} /> Previous
              </button>
              {pageNumbers.map((number) => (
                <button
                  key={number}
                  onClick={() => setCurrentPage(number)}
                  style={{
                    padding: "8px 12px",
                    borderRadius: "6px",
                    border: "1px solid #D1D5DB",
                    backgroundColor:
                      currentPage === number ? "#3B82F6" : "#FFFFFF",
                    color: currentPage === number ? "#FFFFFF" : "#1F2937",
                  }}
                >
                  {number}
                </button>
              ))}
              <button
                onClick={() =>
                  setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                }
              >
                Next <FiChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Components
const RoleBadge = ({ role }) => {
  const config = {
    Admin: { color: "#EDE9FE", textColor: "#7C3AED" },
    Editor: { color: "#DBEAFE", textColor: "#1D4ED8" },
    Author: { color: "#D1FAE5", textColor: "#047857" },
    User: { color: "#F3F4F6", textColor: "#374151" },
  };
  return (
    <span
      style={{
        padding: "6px 12px",
        borderRadius: "16px",
        fontSize: "14px",
        fontWeight: "500",
        backgroundColor: config[role]?.color || "#E5E7EB",
        color: config[role]?.textColor || "#1F2937",
      }}
    >
      {role}
    </span>
  );
};

const StatCard = ({ icon, title, value, color }) => (
  <div
    style={{
      backgroundColor: "#FFFFFF",
      padding: "20px",
      borderRadius: "12px",
      boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
      borderLeft: `4px solid ${color}`,
    }}
  >
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "12px",
        marginBottom: "12px",
      }}
    >
      <div
        style={{
          width: "40px",
          height: "40px",
          borderRadius: "8px",
          backgroundColor: `${color}10`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {icon}
      </div>
      <div style={{ fontSize: "14px", color: "#6B7280" }}>{title}</div>
    </div>
    <div style={{ fontSize: "24px", fontWeight: "600", color: "#1F2937" }}>
      {value}
    </div>
  </div>
);

const SelectBox = ({ options, defaultValue, onChange }) => (
  <select
    defaultValue={defaultValue}
    onChange={onChange}
    style={{
      padding: "10px 12px",
      paddingRight: "32px",
      borderRadius: "8px",
      border: "1px solid #D1D5DB",
      fontSize: "14px",
      backgroundColor: "#FFFFFF",
      color: "#1F2937",
      appearance: "none",
      backgroundImage: `url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e")`,
      backgroundRepeat: "no-repeat",
      backgroundPosition: "right 10px center",
      backgroundSize: "16px",
    }}
  >
    {options.map((option) => (
      <option key={option} value={option}>
        {option}
      </option>
    ))}
  </select>
);

export default Users;
