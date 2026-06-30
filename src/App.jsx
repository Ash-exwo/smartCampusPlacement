import React, { useEffect, useState } from "react";
import StudentPortal from "./components/student";
import ManagerPortal from "./components/manager";
import AdminPortal from "./components/admin";

const AUTH_KEY = "placement-user-auth";
const USERS_KEY = "placement-users";

function App() {
  const [screen, setScreen] = useState("landing");
  const [authMode, setAuthMode] = useState("login");
  const [currentUser, setCurrentUser] = useState(null);
  const [currentRole, setCurrentRole] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  useEffect(() => {
    const savedUser = localStorage.getItem(AUTH_KEY);
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        setCurrentUser(parsed);
        setCurrentRole(parsed.role || "student");
      } catch {
        localStorage.removeItem(AUTH_KEY);
      }
    }

    const users = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
    const adminExists = users.some((user) => user.role === "admin");
    const managerExists = users.some((user) => user.role === "manager");
    const defaults = [];

    if (!adminExists) {
      defaults.push({
        name: "Admin",
        email: "admin@placement.com",
        password: "admin123",
        role: "admin",
      });
    }
    if (!managerExists) {
      defaults.push({
        name: "Placement Manager",
        email: "manager@placement.com",
        password: "manager123",
        role: "manager",
      });
    }

    if (defaults.length > 0) {
      localStorage.setItem(USERS_KEY, JSON.stringify([...defaults, ...users]));
    }
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFeedback("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const { name, email, password, confirmPassword } = formData;
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");

    if (screen === "admin") {
      if (!email || !password) {
        setFeedback("Please enter your admin credentials.");
        return;
      }

      const foundAdmin = users.find(
        (user) =>
          user.role === "admin" &&
          user.email.toLowerCase() === email.toLowerCase() &&
          user.password === password
      );

      if (!foundAdmin) {
        setFeedback("Invalid admin email or password.");
        return;
      }

      localStorage.setItem(AUTH_KEY, JSON.stringify(foundAdmin));
      setCurrentUser(foundAdmin);
      setCurrentRole("admin");
      return;
    }

    if (screen === "manager") {
      if (!email || !password) {
        setFeedback("Please enter your manager credentials.");
        return;
      }

      const foundManager = users.find(
        (user) =>
          user.role === "manager" &&
          user.email.toLowerCase() === email.toLowerCase() &&
          user.password === password
      );

      if (!foundManager) {
        setFeedback("Invalid manager email or password.");
        return;
      }

      localStorage.setItem(AUTH_KEY, JSON.stringify(foundManager));
      setCurrentUser(foundManager);
      setCurrentRole("manager");
      return;
    }

    if (!email || !password || (authMode === "register" && (!name || !confirmPassword))) {
      setFeedback("Please fill in all required fields.");
      return;
    }

    if (authMode === "register") {
      if (password !== confirmPassword) {
        setFeedback("Passwords do not match.");
        return;
      }

      const existingUser = users.find((user) => user.email.toLowerCase() === email.toLowerCase());
      if (existingUser) {
        setFeedback("An account with this email already exists.");
        return;
      }

      const newUser = { name, email, password, role: "student" };
      const updatedUsers = [...users, newUser];
      localStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers));
      setFeedback("Registration successful. Please login to continue.");
      setAuthMode("login");
      setFormData((prev) => ({ ...prev, password: "", confirmPassword: "" }));
      return;
    }

    const foundUser = users.find(
      (user) =>
        user.role === "student" &&
        user.email.toLowerCase() === email.toLowerCase() &&
        user.password === password
    );

    if (!foundUser) {
      setFeedback("Invalid email or password.");
      return;
    }

    localStorage.setItem(AUTH_KEY, JSON.stringify(foundUser));
    setCurrentUser(foundUser);
    setCurrentRole("student");
  };

  const handleLogout = () => {
    localStorage.removeItem(AUTH_KEY);
    setCurrentUser(null);
    setCurrentRole(null);
    setScreen("landing");
    setFeedback("You have been logged out.");
    setFormData({ name: "", email: "", password: "", confirmPassword: "" });
  };

  if (currentUser) {
    if (currentRole === "admin") {
      return <AdminPortal adminName={currentUser.name} onLogout={handleLogout} />;
    }
    if (currentRole === "manager") {
      return <ManagerPortal managerName={currentUser.name} onLogout={handleLogout} />;
    }
    return <StudentPortal studentName={currentUser.name} studentEmail={currentUser.email} onLogout={handleLogout} />;
  }

  if (screen === "landing") {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-5xl rounded-3xl border border-slate-200 bg-white p-8 shadow-xl lg:p-12">
          <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div>
              <div className="inline-flex items-center rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-700">
                Campus Placement Portal
              </div>
              <h1 className="mt-5 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
                Start your placement journey with one click.
              </h1>
              <p className="mt-4 text-lg text-slate-600">
                Choose your role to continue. Students can register or sign in to view their dashboard, while placement managers can access the admin side.
              </p>
            </div>

            <div className="space-y-4">
              <button
                type="button"
                onClick={() => setScreen("student")}
                className="w-full rounded-2xl border border-blue-200 bg-blue-600 p-5 text-left text-white shadow-sm transition hover:bg-blue-700"
              >
                <div className="text-lg font-semibold">Student</div>
                <div className="mt-1 text-sm text-blue-100">Register, login, and open your dashboard.</div>
              </button>

              <button
                type="button"
                onClick={() => setScreen("manager")}
                className="w-full rounded-2xl border border-slate-200 bg-white p-5 text-left text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
              >
                <div className="text-lg font-semibold">Placement Manager</div>
                <div className="mt-1 text-sm text-slate-500">Access placement management features.</div>
              </button>

              <button
                type="button"
                onClick={() => setScreen("admin")}
                className="w-full rounded-2xl border border-slate-200 bg-white p-5 text-left text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
              >
                <div className="text-lg font-semibold">Admin</div>
                <div className="mt-1 text-sm text-slate-500">Add placement managers and manage placement drives.</div>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (screen === "manager") {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl">
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900 text-2xl text-white">
              🧑‍💼
            </div>
            <h2 className="mt-4 text-2xl font-bold text-slate-900">Placement Manager Login</h2>
            <p className="mt-2 text-sm text-slate-500">Sign in to manage companies and placement listings.</p>
          </div>

          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Email Address</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-slate-900"
                placeholder="manager@example.com"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Password</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-slate-900"
                placeholder="Enter your password"
              />
            </div>

            {feedback ? (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
                {feedback}
              </div>
            ) : null}

            <button
              type="submit"
              className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              Login
            </button>
          </form>

          <button
            type="button"
            onClick={() => {
              setScreen("landing");
              setFeedback("");
              setFormData({ name: "", email: "", password: "", confirmPassword: "" });
            }}
            className="mt-4 w-full text-sm font-medium text-slate-500 hover:text-slate-800"
          >
            Back to home
          </button>
        </div>
      </div>
    );
  }

  if (screen === "admin") {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl">
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-900 text-2xl text-white">
              🛡️
            </div>
            <h2 className="mt-4 text-2xl font-bold text-slate-900">Admin Login</h2>
            <p className="mt-2 text-sm text-slate-500">Sign in to manage placement managers and placement drives.</p>
          </div>

          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Email Address</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-slate-900"
                placeholder="admin@placement.com"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Password</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-slate-900"
                placeholder="Enter your password"
              />
            </div>

            {feedback ? (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
                {feedback}
              </div>
            ) : null}

            <button
              type="submit"
              className="w-full rounded-xl bg-indigo-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-800"
            >
              Login
            </button>
          </form>

          <button
            type="button"
            onClick={() => {
              setScreen("landing");
              setFeedback("");
              setFormData({ name: "", email: "", password: "", confirmPassword: "" });
            }}
            className="mt-4 w-full text-sm font-medium text-slate-500 hover:text-slate-800"
          >
            Back to home
          </button>
        </div>
      </div>
    );
  }


  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-2xl text-white">
            🎓
          </div>
          <h1 className="mt-4 text-2xl font-bold text-slate-900">Student Portal</h1>
          <p className="mt-2 text-sm text-slate-500">
            {authMode === "login"
              ? "Sign in to access your student dashboard."
              : "Create an account to begin your placement journey."}
          </p>
        </div>

        <div className="mt-6 flex rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => {
              setAuthMode("login");
              setFeedback("");
            }}
            className={`flex-1 rounded-lg px-3 py-2 text-sm font-semibold transition ${
              authMode === "login" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500"
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthMode("register");
              setFeedback("");
            }}
            className={`flex-1 rounded-lg px-3 py-2 text-sm font-semibold transition ${
              authMode === "register" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500"
            }`}
          >
            Register
          </button>
        </div>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          {authMode === "register" && (
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Full Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                placeholder="Enter your full name"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Email Address</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
              placeholder="student@example.com"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
              placeholder="Enter your password"
            />
          </div>

          {authMode === "register" && (
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Confirm Password</label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                placeholder="Re-enter your password"
              />
            </div>
          )}

          {feedback ? (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
              {feedback}
            </div>
          ) : null}

          <button
            type="submit"
            className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            {authMode === "login" ? "Login" : "Register"}
          </button>
        </form>

        <button
          type="button"
          onClick={() => setScreen("landing")}
          className="mt-4 w-full text-sm font-medium text-slate-500 hover:text-slate-800"
        >
          Back to home
        </button>
      </div>
    </div>
  );
}

export default App;