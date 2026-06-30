import React, { useEffect, useMemo, useState } from "react";

const USERS_KEY = "placement-users";
const DRIVES_KEY = "placement-drives";
const COMPANIES_KEY = "placement-companies";

export default function AdminPortal({ adminName = "Admin", onLogout }) {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [managers, setManagers] = useState([]);
  const [drives, setDrives] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [managerForm, setManagerForm] = useState({ name: "", email: "", password: "" });
  const [driveForm, setDriveForm] = useState({ company: "", job: "", date: "", location: "", status: "Open" });
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    const savedManagers = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
    setManagers(savedManagers.filter((user) => user.role === "manager"));

    const savedCompanies = JSON.parse(localStorage.getItem(COMPANIES_KEY) || "[]");
    if (savedCompanies.length > 0) {
      setDrives(savedCompanies);
      setCompanies(savedCompanies);
    } else {
      const savedDrives = JSON.parse(localStorage.getItem(DRIVES_KEY) || "[]");
      setDrives(savedDrives);
    }
    // load companies for admin overview
    try {
      const savedCompanies = JSON.parse(localStorage.getItem(COMPANIES_KEY) || "[]");
      setCompanies(savedCompanies);
    } catch {
      setCompanies([]);
    }

    const handleCompaniesChanged = (e) => {
      try {
        const data = e && e.detail ? e.detail : JSON.parse(localStorage.getItem(COMPANIES_KEY) || "[]");
        setCompanies(data || []);
        setDrives(data || []);
      } catch {
        const companyData = JSON.parse(localStorage.getItem(COMPANIES_KEY) || "[]") || [];
        setCompanies(companyData);
        setDrives(companyData);
      }
    };
    window.addEventListener("placement-companies-changed", handleCompaniesChanged);
    return () => window.removeEventListener("placement-companies-changed", handleCompaniesChanged);
  }, []);

  useEffect(() => {
    localStorage.setItem(DRIVES_KEY, JSON.stringify(drives));
  }, [drives]);

  const stats = useMemo(
    () => ({
      managers: managers.length,
      drives: drives.length,
      companies: companies.length,
      openDrives: drives.filter((drive) => drive.status === "Open").length,
    }),
    [managers.length, drives, companies.length]
  );

  const normalizedDrives = drives.map((drive) => ({
    ...drive,
    companyLabel: drive.company || drive.name || drive.companyName || "",
    jobLabel: drive.job || drive.position || drive.role || "",
  }));

  const handleManagerChange = (event) => {
    const { name, value } = event.target;
    setManagerForm((prev) => ({ ...prev, [name]: value }));
    setFeedback("");
  };

  const handleDriveChange = (event) => {
    const { name, value } = event.target;
    setDriveForm((prev) => ({ ...prev, [name]: value }));
    setFeedback("");
  };

  const addManager = () => {
    const { name, email, password } = managerForm;
    if (!name || !email || !password) {
      setFeedback("Complete all placement manager fields.");
      return;
    }

    const users = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
    if (users.some((user) => user.email.toLowerCase() === email.toLowerCase())) {
      setFeedback("A user with this email already exists.");
      return;
    }

    const newManager = { id: Date.now(), name, email, password, role: "manager" };
    localStorage.setItem(USERS_KEY, JSON.stringify([...users, newManager]));
    setManagers((prev) => [newManager, ...prev]);
    setFeedback("Placement manager added successfully.");
    setManagerForm({ name: "", email: "", password: "" });
  };

  const addDrive = () => {
    const { company, job, date, location, status } = driveForm;
    if (!company || !job || !date || !location) {
      setFeedback("Complete all drive fields.");
      return;
    }

    const nextDrive = {
      id: Date.now(),
      company,
      job,
      date,
      location,
      status,
    };
    setDrives((prev) => [nextDrive, ...prev]);
    setFeedback("Placement drive added successfully.");
    setDriveForm({ company: "", job: "", date: "", location: "", status: "Open" });
  };

  const removeDrive = (id) => {
    setDrives((prev) => prev.filter((drive) => drive.id !== id));
    setFeedback("Placement drive removed.");
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800 antialiased">
      <header className="bg-white border-b border-slate-100 h-16 fixed top-0 left-0 right-0 z-10 flex items-center justify-between px-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-slate-900 text-white p-2 rounded-xl">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
            </svg>
          </div>
          <div>
            <h1 className="text-md font-bold tracking-tight text-slate-900">Campus Placement</h1>
            <p className="text-xs text-slate-400 font-medium">Admin Portal</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-sm text-slate-600">{adminName}</div>
          <button
            onClick={onLogout}
            className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Logout
          </button>
        </div>
      </header>

      <div className="flex pt-16 flex-1">
        <nav className="w-64 bg-white border-r border-slate-100 fixed top-16 bottom-0 left-0 p-4 flex flex-col gap-1 z-10">
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
              activeTab === "dashboard"
                ? "bg-slate-900 text-white"
                : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            Dashboard
          </button>
          <button
            onClick={() => setActiveTab("managers")}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
              activeTab === "managers"
                ? "bg-slate-900 text-white"
                : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            Placement Managers
          </button>
          <button
            onClick={() => setActiveTab("drives")}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
              activeTab === "drives"
                ? "bg-slate-900 text-white"
                : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            Drives
          </button>
          <button
            onClick={() => setActiveTab("profile")}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
              activeTab === "profile"
                ? "bg-slate-900 text-white"
                : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            Profile
          </button>
        </nav>

        <main className="ml-64 flex-1 p-8 bg-slate-50/50 overflow-y-auto">
          {activeTab === "dashboard" && (
            <div className="max-w-6xl mx-auto space-y-8">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Admin Dashboard</h2>
                <p className="text-sm text-slate-500 mt-1">Manage placement managers and review placement drives.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
                  <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Active placement managers</p>
                  <p className="mt-3 text-4xl font-bold text-slate-900">{stats.managers}</p>
                </div>
                <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
                  <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Placement drives</p>
                  <p className="mt-3 text-4xl font-bold text-slate-900">{stats.drives}</p>
                </div>
                <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
                  <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Companies</p>
                  <p className="mt-3 text-4xl font-bold text-slate-900">{stats.companies}</p>
                </div>
                <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
                  <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Open drives</p>
                  <p className="mt-3 text-4xl font-bold text-slate-900">{stats.openDrives}</p>
                </div>
              </div>

              <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-semibold text-slate-900">All placement drives</h3>
                <div className="mt-4 space-y-4">
                  {normalizedDrives.map((drive) => (
                    <div key={drive.id} className="rounded-3xl border border-slate-100 bg-slate-50 p-4">
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <p className="font-semibold text-slate-900">{drive.companyLabel}</p>
                          <p className="text-sm text-slate-500">{drive.jobLabel}</p>
                        </div>
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase ${
                          drive.status === "Open"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-slate-200 text-slate-600"
                        }`}
                        >
                          {drive.status}
                        </span>
                      </div>
                      <p className="text-sm text-slate-500 mt-2">
                        {drive.location} • {drive.date}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "managers" && (
            <div className="max-w-6xl mx-auto space-y-8">
              <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">Placement Managers</h2>
                  <p className="text-sm text-slate-500 mt-1">Add new managers and manage existing placement manager accounts.</p>
                </div>
                <div className="rounded-3xl border border-slate-100 bg-white p-4 shadow-sm">
                  <p className="text-sm text-slate-500">Total placement managers</p>
                  <p className="mt-2 text-3xl font-bold text-slate-900">{stats.managers}</p>
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-[0.95fr_0.65fr]">
                <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
                  <div className="space-y-4">
                    {managers.length === 0 ? (
                      <div className="rounded-3xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
                        No placement managers have been created yet.
                      </div>
                    ) : (
                      managers.map((manager) => (
                        <div key={manager.id} className="rounded-3xl border border-slate-100 bg-slate-50 p-4">
                          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                              <p className="font-semibold text-slate-900">{manager.name}</p>
                              <p className="text-sm text-slate-500">{manager.email}</p>
                            </div>
                            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">Manager</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
                  <h3 className="text-lg font-semibold text-slate-900">Add Manager</h3>
                  <p className="text-sm text-slate-500 mt-1">Create a new placement manager account.</p>

                  <div className="mt-6 space-y-4">
                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">Name</label>
                      <input
                        name="name"
                        value={managerForm.name}
                        onChange={handleManagerChange}
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-slate-900"
                        placeholder="Manager name"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">Email</label>
                      <input
                        name="email"
                        type="email"
                        value={managerForm.email}
                        onChange={handleManagerChange}
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-slate-900"
                        placeholder="manager@example.com"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">Password</label>
                      <input
                        name="password"
                        type="password"
                        value={managerForm.password}
                        onChange={handleManagerChange}
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-slate-900"
                        placeholder="Temporary password"
                      />
                    </div>

                    {feedback ? (
                      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                        {feedback}
                      </div>
                    ) : null}

                    <button
                      type="button"
                      onClick={addManager}
                      className="w-full rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
                    >
                      Add Manager
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "drives" && (
            <div className="max-w-6xl mx-auto space-y-8">
              <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">Placement Drives</h2>
                  <p className="text-sm text-slate-500 mt-1">Create and manage placement drives for managers and students.</p>
                </div>
                <div className="rounded-3xl border border-slate-100 bg-white p-4 shadow-sm">
                  <p className="text-sm text-slate-500">Active drives</p>
                  <p className="mt-2 text-3xl font-bold text-slate-900">{stats.openDrives}</p>
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-[0.95fr_0.65fr]">
                <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
                  {drives.length === 0 ? (
                    <div className="rounded-3xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
                      No drives have been added yet.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {normalizedDrives.map((drive) => (
                        <div key={drive.id} className="rounded-3xl border border-slate-100 bg-slate-50 p-4">
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                              <p className="font-semibold text-slate-900">{drive.companyLabel}</p>
                              <p className="text-sm text-slate-500">{drive.jobLabel} • {drive.location}</p>
                              <p className="text-sm text-slate-500 mt-1">{drive.date}</p>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase ${
                                drive.status === "Open"
                                  ? "bg-emerald-100 text-emerald-700"
                                  : "bg-slate-200 text-slate-600"
                              }`}
                              >
                                {drive.status}
                              </span>
                              <button
                                onClick={() => removeDrive(drive.id)}
                                className="rounded-2xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
                  <h3 className="text-lg font-semibold text-slate-900">Add Placement Drive</h3>
                  <p className="text-sm text-slate-500 mt-1">Create a new placement drive that managers and students can access.</p>

                  <div className="mt-6 space-y-4">
                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">Company</label>
                      <input
                        name="company"
                        value={driveForm.company}
                        onChange={handleDriveChange}
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-slate-900"
                        placeholder="Company name"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">Job Role</label>
                      <input
                        name="job"
                        value={driveForm.job}
                        onChange={handleDriveChange}
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-slate-900"
                        placeholder="Job role"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">Date</label>
                      <input
                        name="date"
                        type="date"
                        value={driveForm.date}
                        onChange={handleDriveChange}
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-slate-900"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">Location</label>
                      <input
                        name="location"
                        value={driveForm.location}
                        onChange={handleDriveChange}
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-slate-900"
                        placeholder="Campus / Online"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">Status</label>
                      <select
                        name="status"
                        value={driveForm.status}
                        onChange={handleDriveChange}
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-slate-900"
                      >
                        <option>Open</option>
                        <option>Closed</option>
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={addDrive}
                      className="w-full rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
                    >
                      Add Drive
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "profile" && (
            <div className="max-w-4xl mx-auto space-y-8">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Admin Profile</h2>
                <p className="text-sm text-slate-500 mt-1">View account details for your admin role.</p>
              </div>
              <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
                <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900">{adminName}</h3>
                    <p className="text-sm text-slate-500">Administrator account</p>
                  </div>
                  <div className="rounded-3xl bg-slate-50 px-4 py-3 text-sm text-slate-600">Active since 2026</div>
                </div>
                <div className="mt-8 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-3xl border border-slate-100 bg-slate-50 p-5">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Email</p>
                    <p className="mt-2 text-sm font-semibold text-slate-900">admin@placement.com</p>
                  </div>
                  <div className="rounded-3xl border border-slate-100 bg-slate-50 p-5">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Role</p>
                    <p className="mt-2 text-sm font-semibold text-slate-900">Administrator</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
