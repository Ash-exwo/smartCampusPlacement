import React, { useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "placement-companies";
const APPLICATIONS_KEY = "placement-student-applications";
const PROFILE_STORAGE_KEY = "placement-student-profiles";

export default function ManagerPortal({ managerName = "Manager", onLogout }) {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [companies, setCompanies] = useState([]);
  const [isCompaniesLoaded, setIsCompaniesLoaded] = useState(false);
  const [applicationsMap, setApplicationsMap] = useState({});
  const [profilesMap, setProfilesMap] = useState({});
  const [expandedCompanyId, setExpandedCompanyId] = useState(null);
  const [formState, setFormState] = useState({
    name: "",
    position: "",
    location: "",
    package: "",
    cgpaMin: "",
    cgpaMax: "",
    status: "Open",
  });
  const [editCompanyId, setEditCompanyId] = useState(null);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setCompanies(JSON.parse(saved));
      } catch {
        setCompanies([]);
      }
    } else {
      setCompanies([
        {
          id: 1,
          name: "Google",
          position: "Software Engineer",
          location: "Remote",
          package: "18 LPA",
          cgpaMin: "8.0",
          cgpaMax: "10.0",
          status: "Open",
        },
        {
          id: 2,
          name: "Microsoft",
          position: "Cloud Developer",
          location: "On Campus",
          package: "15 LPA",
          cgpaMin: "7.0",
          cgpaMax: "9.5",
          status: "Open",
        },
      ]);
    }
    setIsCompaniesLoaded(true);
    // load applications and student profiles for manager view
    try {
      const savedApps = JSON.parse(localStorage.getItem(APPLICATIONS_KEY) || "{}");
      setApplicationsMap(savedApps || {});
    } catch {
      setApplicationsMap({});
    }
    try {
      const savedProfiles = JSON.parse(localStorage.getItem(PROFILE_STORAGE_KEY) || "{}");
      setProfilesMap(savedProfiles || {});
    } catch {
      setProfilesMap({});
    }

    const handleCompaniesChanged = (e) => {
      try {
        const data = e && e.detail ? e.detail : JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
        setCompanies(data || []);
      } catch {
        setCompanies(JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]") || []);
      }
    };
    const handleApplicationsChanged = (e) => {
      try {
        const data = e && e.detail ? e.detail : JSON.parse(localStorage.getItem(APPLICATIONS_KEY) || "{}");
        setApplicationsMap(data || {});
      } catch {
        setApplicationsMap(JSON.parse(localStorage.getItem(APPLICATIONS_KEY) || "{}")==="" ? {} : JSON.parse(localStorage.getItem(APPLICATIONS_KEY) || "{}"));
      }
    };
    const handleProfilesChanged = (e) => {
      try {
        const data = e && e.detail ? e.detail : JSON.parse(localStorage.getItem(PROFILE_STORAGE_KEY) || "{}");
        setProfilesMap(data || {});
      } catch {
        setProfilesMap(JSON.parse(localStorage.getItem(PROFILE_STORAGE_KEY) || "{}")==="" ? {} : JSON.parse(localStorage.getItem(PROFILE_STORAGE_KEY) || "{}"));
      }
    };

    window.addEventListener("placement-companies-changed", handleCompaniesChanged);
    window.addEventListener("placement-applications-changed", handleApplicationsChanged);
    window.addEventListener("placement-student-profiles-changed", handleProfilesChanged);
    return () => {
      window.removeEventListener("placement-companies-changed", handleCompaniesChanged);
      window.removeEventListener("placement-applications-changed", handleApplicationsChanged);
      window.removeEventListener("placement-student-profiles-changed", handleProfilesChanged);
    };
  }, []);

  useEffect(() => {
    if (!isCompaniesLoaded) {
      return;
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(companies));
    try {
      window.dispatchEvent(new CustomEvent("placement-companies-changed", { detail: companies }));
    } catch (e) {
      // ignore in environments without window
    }
  }, [companies, isCompaniesLoaded]);

  const stats = useMemo(() => {
    const open = companies.filter((company) => company.status === "Open").length;
    const closed = companies.filter((company) => company.status === "Closed").length;
    return {
      total: companies.length,
      open,
      closed,
    };
  }, [companies]);

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormState((prev) => ({ ...prev, [name]: value }));
    setFeedback("");
  };

  const resetForm = () => {
    setFormState({ name: "", position: "", location: "", package: "", cgpaMin: "", cgpaMax: "", status: "Open" });
    setEditCompanyId(null);
    setFeedback("");
  };

  const handleEdit = (company) => {
    setEditCompanyId(company.id);
    setFormState({
      name: company.name || "",
      position: company.position || "",
      location: company.location || "",
      package: company.package || "",
      cgpaMin: company.cgpaMin || "",
      cgpaMax: company.cgpaMax || "",
      status: company.status || "Open",
    });
    setActiveTab("companies");
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const { name, position, location, package: pkg, cgpaMin, cgpaMax, status } = formState;

    if (!name || !position || !location || !pkg || !cgpaMin || !cgpaMax) {
      setFeedback("Please fill in all company fields, including the CGPA range.");
      return;
    }

    const minValue = parseFloat(cgpaMin);
    const maxValue = parseFloat(cgpaMax);
    if (Number.isNaN(minValue) || Number.isNaN(maxValue) || minValue < 0 || maxValue > 10 || minValue > maxValue) {
      setFeedback("Enter a valid CGPA range with min <= max between 0 and 10.");
      return;
    }

    if (editCompanyId) {
      setCompanies((current) =>
        current.map((c) =>
          c.id === editCompanyId
            ? { ...c, name, position, location, package: pkg, cgpaMin, cgpaMax, status }
            : c
        )
      );
      setEditCompanyId(null);
      setFeedback("Company updated successfully.");
    } else {
      const newId = companies && companies.length ? Math.max(...companies.map((c) => c.id)) + 1 : 1;
      const newCompany = {
        id: newId,
        name,
        position,
        location,
        package: pkg,
        cgpaMin,
        cgpaMax,
        status,
      };
      setCompanies((current) => [newCompany, ...(current || [])]);
      setFeedback("Company added successfully.");
      resetForm();
    }
    setActiveTab("companies");
    setFeedback((f) => f);
  };

  const handleRemove = (id) => {
    setCompanies((current) => current.filter((company) => company.id !== id));
    setFeedback("Company removed successfully.");
  };

  const getApplicantsForCompany = (companyId) => {
    const applicants = [];
    Object.entries(applicationsMap).forEach(([studentEmail, apps]) => {
      (apps || []).forEach((app) => {
        if (app.companyId === companyId) {
          applicants.push({
            email: studentEmail,
            name: (profilesMap[studentEmail] && profilesMap[studentEmail].name) || studentEmail,
            status: app.status,
            appliedAt: app.appliedAt,
          });
        }
      });
    });
    return applicants;
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800 antialiased">
      <header className="bg-white border-b border-slate-100 h-16 fixed top-0 left-0 right-0 z-10 flex items-center justify-between px-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-slate-900 text-white p-2 rounded-xl">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M12 20.5a8.5 8.5 0 100-17 8.5 8.5 0 000 17z" />
            </svg>
          </div>
          <div>
            <h1 className="text-md font-bold tracking-tight text-slate-900">Campus Placement</h1>
            <p className="text-xs text-slate-400 font-medium">Manager Portal</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-sm text-slate-600">{managerName}</div>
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
            <span>Dashboard</span>
          </button>
          <button
            onClick={() => setActiveTab("companies")}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
              activeTab === "companies"
                ? "bg-slate-900 text-white"
                : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <span>Companies</span>
          </button>
          <button
            onClick={() => setActiveTab("profile")}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
              activeTab === "profile"
                ? "bg-slate-900 text-white"
                : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <span>Profile</span>
          </button>
        </nav>

        <main className="ml-64 flex-1 p-8 bg-slate-50/50 overflow-y-auto">
          {activeTab === "dashboard" && (
            <div className="max-w-6xl mx-auto space-y-8">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Manager Dashboard</h2>
                <p className="text-sm text-slate-500 mt-1">Manage company postings and review placement activity.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
                  <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Total companies</p>
                  <p className="mt-3 text-4xl font-bold text-slate-900">{stats.total}</p>
                </div>
                <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
                  <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Open roles</p>
                  <p className="mt-3 text-4xl font-bold text-slate-900">{stats.open}</p>
                </div>
                <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
                  <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Closed roles</p>
                  <p className="mt-3 text-4xl font-bold text-slate-900">{stats.closed}</p>
                </div>
              </div>

              <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-semibold text-slate-900">All company updates</h3>
                <div className="mt-4 space-y-4">
                  {companies.map((company) => (
                    <div key={company.id} className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <p className="font-semibold text-slate-900">{company.name}</p>
                          <p className="text-sm text-slate-500">{company.position} • {company.location}</p>
                        </div>
                        <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold uppercase tracking-[0.17em] text-slate-600">{company.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900">All company drives</h3>
                    <p className="text-sm text-slate-500">View every drive and current applicant counts.</p>
                  </div>
                  <span className="text-sm text-slate-500">{companies.length} total</span>
                </div>
                <div className="space-y-4">
                  {companies.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
                      No drives added yet.
                    </div>
                  ) : (
                    companies.map((company) => {
                      const applicantCount = getApplicantsForCompany(company.id).length;
                      return (
                        <div key={company.id} className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                              <p className="font-semibold text-slate-900">{company.name}</p>
                              <p className="text-sm text-slate-500">{company.position} • {company.location}</p>
                              <p className="text-sm text-slate-500">Package: {company.package}</p>
                            </div>
                            <div className="flex flex-wrap gap-2 items-center text-sm text-slate-500">
                              <span className="rounded-full bg-slate-100 px-3 py-1">Applicants: {applicantCount}</span>
                              <span className="rounded-full bg-slate-100 px-3 py-1">{company.status}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === "companies" && (
            <div className="max-w-6xl mx-auto space-y-8">
              <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">Companies</h2>
                  <p className="text-sm text-slate-500 mt-1">Add, update, remove, and view all company listings.</p>
                </div>
                <div className="rounded-3xl border border-slate-100 bg-white p-4 shadow-sm">
                  <p className="text-sm text-slate-500">Total Listings</p>
                  <p className="mt-2 text-3xl font-bold text-slate-900">{companies.length}</p>
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-[0.95fr_0.65fr]">
                <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
                  <div className="mb-6 flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-slate-900">Company List</h3>
                    <span className="text-sm text-slate-500">Manage roles</span>
                  </div>

                  {companies.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
                      No companies available yet.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {companies.map((company) => {
                        const applicantCount = getApplicantsForCompany(company.id).length;
                        return (
                          <div key={company.id} className="rounded-3xl border border-slate-100 bg-slate-50 p-4">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                              <div>
                                <p className="font-semibold text-slate-900">{company.name}</p>
                                <p className="text-sm text-slate-500">{company.position} • {company.location}</p>
                                <p className="text-sm text-slate-500">Package: {company.package}</p>
                                <p className="text-sm text-slate-500">CGPA range: {company.cgpaMin || "0"} - {company.cgpaMax || "10"}</p>
                                <p className="text-sm text-slate-500">Applicants: {applicantCount}</p>
                              </div>
                              <div className="flex flex-wrap gap-2 text-sm items-center">
                                <span className={`rounded-full px-3 py-1 font-semibold ${
                                  company.status === "Open"
                                    ? "bg-emerald-50 text-emerald-700"
                                    : "bg-slate-200 text-slate-700"
                                }`}>{company.status}</span>
                                <button
                                  onClick={() => handleEdit(company)}
                                  className="rounded-2xl border border-slate-200 bg-white px-3 py-2 text-slate-700 transition hover:bg-slate-100"
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={() => handleRemove(company.id)}
                                  className="rounded-2xl border border-red-200 bg-red-50 px-3 py-2 text-red-700 transition hover:bg-red-100"
                                >
                                  Remove
                                </button>
                                <button
                                  onClick={() => setExpandedCompanyId(expandedCompanyId === company.id ? null : company.id)}
                                  className="rounded-2xl border border-slate-200 bg-white px-3 py-2 text-slate-700 transition hover:bg-slate-50"
                                >
                                  {expandedCompanyId === company.id ? 'Hide Applicants' : 'View Applicants'}
                                </button>
                              </div>
                            </div>
                            {expandedCompanyId === company.id ? (
                              <div className="mt-4 border-t pt-4">
                                <h4 className="text-sm font-semibold text-slate-800 mb-2">Applicants</h4>
                                {applicantCount === 0 ? (
                                  <div className="text-sm text-slate-500">No applicants yet.</div>
                                ) : (
                                  <div className="space-y-2">
                                    {getApplicantsForCompany(company.id).map((app, i) => (
                                      <div key={i} className="flex flex-col gap-2 rounded-xl bg-white border p-3 sm:flex-row sm:items-center sm:justify-between">
                                        <div>
                                          <div className="font-semibold text-sm text-slate-900">{app.name}</div>
                                          <div className="text-xs text-slate-500">{app.email}</div>
                                          <div className="text-xs text-slate-500">{app.appliedAt ? new Date(app.appliedAt).toLocaleString() : ''}</div>
                                        </div>
                                        <div className="text-sm text-slate-500">{app.status}</div>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            ) : null}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
                  <h3 className="text-lg font-semibold text-slate-900">{editCompanyId ? "Update company" : "Add company"}</h3>
                  <p className="text-sm text-slate-500 mt-1">Add or edit a posting in the companies list with required CGPA.</p>

                  <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">Company Name</label>
                      <input
                        name="name"
                        value={formState.name}
                        onChange={handleInputChange}
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-slate-900"
                        placeholder="Google"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">Role / Position</label>
                      <input
                        name="position"
                        value={formState.position}
                        onChange={handleInputChange}
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-slate-900"
                        placeholder="Software Engineer"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">Location</label>
                      <input
                        name="location"
                        value={formState.location}
                        onChange={handleInputChange}
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-slate-900"
                        placeholder="Remote"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">Package</label>
                      <input
                        name="package"
                        value={formState.package}
                        onChange={handleInputChange}
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-slate-900"
                        placeholder="18 LPA"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">CGPA Min</label>
                      <input
                        name="cgpaMin"
                        type="number"
                        step="0.01"
                        min="0"
                        max="10"
                        value={formState.cgpaMin}
                        onChange={handleInputChange}
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-slate-900"
                        placeholder="7.0"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">CGPA Max</label>
                      <input
                        name="cgpaMax"
                        type="number"
                        step="0.01"
                        min="0"
                        max="10"
                        value={formState.cgpaMax}
                        onChange={handleInputChange}
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-slate-900"
                        placeholder="10.0"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">Status</label>
                      <select
                        name="status"
                        value={formState.status}
                        onChange={handleInputChange}
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-slate-900"
                      >
                        <option>Open</option>
                        <option>Closed</option>
                      </select>
                    </div>

                    {feedback ? (
                      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                        {feedback}
                      </div>
                    ) : null}

                    <div className="flex flex-col gap-3 sm:flex-row">
                      <button
                        type="submit"
                        className="rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
                      >
                        {editCompanyId ? "Update" : "Add Company"}
                      </button>
                      <button
                        type="button"
                        onClick={resetForm}
                        className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                      >
                        Clear
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}

          {activeTab === "profile" && (
            <div className="max-w-4xl mx-auto space-y-8">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Manager Profile</h2>
                <p className="text-sm text-slate-500 mt-1">Review your profile and access settings.</p>
              </div>

              <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
                <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900">{managerName}</h3>
                    <p className="text-sm text-slate-500">Placement Manager account</p>
                  </div>
                  <div className="rounded-3xl bg-slate-50 px-4 py-3 text-sm text-slate-600">Active since 2026</div>
                </div>

                <div className="mt-8 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-3xl border border-slate-100 bg-slate-50 p-5">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Email</p>
                    <p className="mt-2 text-sm font-semibold text-slate-900">manager@placement.com</p>
                  </div>
                  <div className="rounded-3xl border border-slate-100 bg-slate-50 p-5">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Role</p>
                    <p className="mt-2 text-sm font-semibold text-slate-900">Placement Manager</p>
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
