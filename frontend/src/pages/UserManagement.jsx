
import { useState, useEffect, useCallback } from "react";

import {
  Users,
  UserPlus,
  Search,
  ShieldCheck,
  User,
  MoreVertical,
  X,
  RefreshCw,
  Pencil,
  Trash2,
} from "lucide-react";

import Header from "../components/Header";
import Sidebar from "../components/Sidebar";

import "./UserManagement.css";

const API_URL = "https://weather-truck-routing-api-sainu.onrender.com/api";

function UserManagement() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    role: "Staff",
  });

  // FETCH USERS

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/users/`);

      if (!response.ok) {
        throw new Error("Unable to fetch users.");
      }

      const data = await response.json();

      if (data.success) {
        setUsers(data.users);
      } else {
        throw new Error(data.error || "Failed to load users.");
      }
    } catch (err) {
      setError(err.message || "Backend connection failed.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // RESET FORM

  const resetForm = () => {
    setNewUser({
      name: "",
      email: "",
      role: "Staff",
    });

    setEditingUser(null);
    setShowForm(false);
  };

  // ADD OR UPDATE USER

  const saveUser = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const isEditing = Boolean(editingUser);

      const url = isEditing
        ? `${API_URL}/users/${editingUser.id}/`
        : `${API_URL}/users/`;

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          name: newUser.name.trim(),
          email: newUser.email.trim().toLowerCase(),
          role: newUser.role,
          status: isEditing ? editingUser.status : "Active",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to save user.");
      }

      alert(
        isEditing
          ? "User updated successfully!"
          : "User created successfully!"
      );

      resetForm();
      await fetchUsers();

    } catch (err) {
      alert(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  // OPEN EDIT FORM

  const editUser = (user) => {
    if (user.role === "Admin") {
      alert("Admin account cannot be edited here.");
      return;
    }

    setEditingUser(user);

    setNewUser({
      name: user.name,
      email: user.email,
      role: user.role,
    });

    setShowForm(true);
  };

  // DELETE USER

  const deleteUser = async (user) => {
    if (user.role === "Admin") {
      alert("Admin account cannot be deleted here.");
      return;
    }

    const confirmDelete = window.confirm(
      `Are you sure you want to delete ${user.name}?`
    );

    if (!confirmDelete) return;

    try {
      setError("");

      const response = await fetch(
        `${API_URL}/users/${user.id}/`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Unable to delete user.");
      }

      alert("User deleted successfully!");

      await fetchUsers();

    } catch (err) {
      alert(err.message || "Delete failed.");
    }
  };

  // UPDATE USER STATUS

  const toggleStatus = async (user) => {
    if (user.role === "Admin") {
      alert("Admin account cannot be modified here.");
      return;
    }

    const updatedStatus =
      user.status === "Active" ? "Inactive" : "Active";

    try {
      const response = await fetch(
        `${API_URL}/users/${user.id}/`,
        {
          method: "PUT",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            name: user.name,
            email: user.email,
            role: user.role,
            status: updatedStatus,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to update status.");
      }

      await fetchUsers();

    } catch (err) {
      alert(err.message || "Status update failed.");
    }
  };

  // SEARCH

  const filteredUsers = users.filter((user) =>
    `${user.name} ${user.email} ${user.role}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // STATISTICS

  const activeUsers = users.filter(
    (user) => user.status === "Active"
  ).length;

  const adminUsers = users.filter(
    (user) => user.role === "Admin"
  ).length;

  // UI

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Header />

        <div className="users-container">

          <div className="users-heading">
            <div>
              <span className="users-eyebrow">
                ADMINISTRATION
              </span>

              <h1>User Management</h1>

              <p>
                Manage RouteWise users, roles and account access.
              </p>
            </div>

            <button
              className="add-user-btn"
              onClick={() => {
                resetForm();
                setShowForm(true);
              }}
            >
              <UserPlus size={18} />
              Add New User
            </button>
          </div>

          {error && (
            <div className="user-error-message">
              {error}
              <button onClick={fetchUsers}>Retry</button>
            </div>
          )}

          {/* STATISTICS */}

          <div className="user-stats">

            <div className="user-stat-card">
              <div className="user-stat-icon">
                <Users />
              </div>

              <div>
                <span>Total Users</span>
                <h2>{users.length}</h2>
              </div>
            </div>

            <div className="user-stat-card">
              <div className="user-stat-icon">
                <ShieldCheck />
              </div>

              <div>
                <span>Active Users</span>
                <h2>{activeUsers}</h2>
              </div>
            </div>

            <div className="user-stat-card">
              <div className="user-stat-icon">
                <User />
              </div>

              <div>
                <span>Administrators</span>
                <h2>{adminUsers}</h2>
              </div>
            </div>

          </div>

          {/* USERS TABLE */}

          <section className="users-table-card">

            <div className="users-table-heading">

              <div>
                <h2>All Users</h2>
                <p>View and manage registered accounts</p>
              </div>

              <div className="user-search">
                <Search size={17} />

                <input
                  type="text"
                  placeholder="Search users..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <button
                className="user-action-btn"
                onClick={fetchUsers}
                title="Refresh users"
              >
                <RefreshCw size={18} />
              </button>

            </div>

            <div className="users-table-wrapper">

              <table className="users-table">

                <thead>
                  <tr>
                    <th>User</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>

                  {loading ? (
                    <tr>
                      <td colSpan="4" className="no-users">
                        Loading users...
                      </td>
                    </tr>
                  ) : filteredUsers.map((user) => (

                    <tr key={user.id}>

                      <td>
                        <div className="user-info">

                          <div className="user-avatar">
                            {user.name.charAt(0).toUpperCase()}
                          </div>

                          <div>
                            <strong>{user.name}</strong>
                            <span>{user.email}</span>
                          </div>

                        </div>
                      </td>

                      <td>
                        <span
                          className={`role-badge ${user.role.toLowerCase()}`}
                        >
                          {user.role}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`status-badge ${user.status.toLowerCase()}`}
                        >
                          <span className="status-dot"></span>
                          {user.status}
                        </span>
                      </td>

                      <td>
                        <div className="user-row-actions">

                          <button
                            className="user-action-btn edit-user-btn"
                            onClick={() => editUser(user)}
                            disabled={user.role === "Admin"}
                            title="Edit User"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            className="user-action-btn"
                            onClick={() => toggleStatus(user)}
                            disabled={user.role === "Admin"}
                            title="Toggle Status"
                          >
                            <MoreVertical size={19} />
                          </button>

                          <button
                            className="user-action-btn delete-user-btn"
                            onClick={() => deleteUser(user)}
                            disabled={user.role === "Admin"}
                            title="Delete User"
                          >
                            <Trash2 size={17} />
                          </button>

                        </div>
                      </td>

                    </tr>

                  ))}

                  {!loading && filteredUsers.length === 0 && (
                    <tr>
                      <td colSpan="4" className="no-users">
                        No users found.
                      </td>
                    </tr>
                  )}

                </tbody>

              </table>

            </div>

          </section>

          {/* ADD / EDIT MODAL */}

          {showForm && (

            <div className="user-modal-overlay">

              <form
                className="user-modal"
                onSubmit={saveUser}
              >

                <div className="user-modal-heading">

                  <div>
                    <h2>
                      {editingUser ? "Edit User" : "Add New User"}
                    </h2>

                    <p>
                      {editingUser
                        ? "Update user information"
                        : "Create a RouteWise user account"}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={resetForm}
                  >
                    <X />
                  </button>

                </div>

                <label>Full Name</label>

                <input
                  type="text"
                  required
                  value={newUser.name}
                  onChange={(e) =>
                    setNewUser({
                      ...newUser,
                      name: e.target.value,
                    })
                  }
                  placeholder="Enter full name"
                />

                <label>Email Address</label>

                <input
                  type="email"
                  required
                  value={newUser.email}
                  onChange={(e) =>
                    setNewUser({
                      ...newUser,
                      email: e.target.value,
                    })
                  }
                  placeholder="Enter email address"
                />

                <label>User Role</label>

                <select
                  value={newUser.role}
                  onChange={(e) =>
                    setNewUser({
                      ...newUser,
                      role: e.target.value,
                    })
                  }
                >
                  <option value="Staff">Staff</option>
                  <option value="Manager">Manager</option>
                  <option value="Admin">Admin</option>
                </select>

                <button
                  type="submit"
                  className="add-user-submit"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingUser
                    ? "Update User"
                    : "Create User"}
                </button>

              </form>

            </div>

          )}

        </div>
      </main>
    </div>
  );
}

export default UserManagement;


