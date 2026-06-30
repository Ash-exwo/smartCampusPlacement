import React, { useEffect, useState } from 'react';

const PROFILE_STORAGE_KEY = 'placement-student-profiles';
const COMPANIES_STORAGE_KEY = 'placement-companies';
const APPLICATIONS_STORAGE_KEY = 'placement-student-applications';

export default function StudentPortal({ studentName = 'Student', studentEmail, onLogout }) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [profile, setProfile] = useState(null);
  const [profileForm, setProfileForm] = useState({
    name: studentName || '',
    degree: '',
    certificate: '',
    cgpa: '',
    resume: '',
  });
  const [companies, setCompanies] = useState([]);
  const [applications, setApplications] = useState([]);
  const [feedback, setFeedback] = useState('');

  const stats = {
    totalApplications: applications.length,
    companiesApplied: Array.from(new Set(applications.map((item) => item.companyId))).length,
    interviewsScheduled: applications.filter((item) => item.status === 'Interview').length,
    offersReceived: applications.filter((item) => item.status === 'Offer').length,
  };

  const metrics = [
    { title: 'Total Applications', value: stats.totalApplications, sub: 'Updated when you apply', color: 'bg-blue-50 text-blue-600', icon: '📄' },
    { title: 'Companies Applied', value: stats.companiesApplied, sub: 'Based on eligible company applications', color: 'bg-purple-50 text-purple-600', icon: '🏢' },
    { title: 'Interview Scheduled', value: stats.interviewsScheduled, sub: 'Track interview status', color: 'bg-green-50 text-green-600', icon: '📅' },
    { title: 'Offers Received', value: stats.offersReceived, sub: 'Updated after offer status changes', color: 'bg-neutral-100 text-neutral-800', icon: '✅' },
  ];

  const notifications = [
    { text: "Application shortlisted for Google - Software Engineer", time: "2 hours ago", dotColor: "bg-green-500" },
    { text: "New company posted: Tesla - AI Engineer", time: "5 hours ago", dotColor: "bg-blue-500" },
    { text: "Interview reminder: Microsoft tomorrow at 2:00 PM", time: "1 day ago", dotColor: "bg-amber-500" }
  ];

  useEffect(() => {
    const savedProfiles = JSON.parse(localStorage.getItem(PROFILE_STORAGE_KEY) || '{}');
    const currentProfile = studentEmail ? savedProfiles[studentEmail] : null;
    if (currentProfile) {
      setProfile(currentProfile);
      setProfileForm({
        name: currentProfile.name || studentName,
        degree: currentProfile.degree || '',
        certificate: currentProfile.certificate || '',
        cgpa: currentProfile.cgpa || '',
        resume: currentProfile.resume || '',
      });
    } else {
      setProfileForm((prev) => ({ ...prev, name: studentName }));
      setActiveTab('profile');
    }

    const savedCompanies = JSON.parse(localStorage.getItem(COMPANIES_STORAGE_KEY) || '[]');
    setCompanies(savedCompanies);

    const savedApplications = JSON.parse(localStorage.getItem(APPLICATIONS_STORAGE_KEY) || '{}');
    const currentApplications = studentEmail ? savedApplications[studentEmail] || [] : [];
    setApplications(currentApplications);
  }, [studentEmail, studentName]);

  useEffect(() => {
    const handler = (e) => {
      try {
        const data = e && e.detail ? e.detail : JSON.parse(localStorage.getItem(COMPANIES_STORAGE_KEY) || '[]');
        setCompanies(data || []);
      } catch {
        setCompanies(JSON.parse(localStorage.getItem(COMPANIES_STORAGE_KEY) || '[]') || []);
      }
    };
    window.addEventListener('placement-companies-changed', handler);
    return () => window.removeEventListener('placement-companies-changed', handler);
  }, []);

  const profileComplete = Boolean(profile && profile.cgpa && profile.degree && profile.certificate && profile.resume);

  useEffect(() => {
    if (!profileComplete) {
      setActiveTab('profile');
    }
  }, [profileComplete]);

  const handleProfileChange = (event) => {
    const { name, value } = event.target;
    setProfileForm((prev) => ({ ...prev, [name]: value }));
    setFeedback('');
  };

  const handleApply = (company) => {
    const alreadyApplied = applications.some((item) => item.companyId === company.id);
    if (alreadyApplied) return;

    const nextApplication = {
      companyId: company.id,
      companyName: company.name,
      role: company.position,
      status: 'Applied',
      appliedAt: new Date().toISOString(),
    };
    const nextApplications = [...applications, nextApplication];
    setApplications(nextApplications);

    const savedApplications = JSON.parse(localStorage.getItem(APPLICATIONS_STORAGE_KEY) || '{}');
    localStorage.setItem(
      APPLICATIONS_STORAGE_KEY,
      JSON.stringify({ ...savedApplications, [studentEmail]: nextApplications })
    );
    window.dispatchEvent(new CustomEvent('placement-applications-changed', { detail: { ...savedApplications, [studentEmail]: nextApplications } }));
  };

  const handleProfileSubmit = (event) => {
    event.preventDefault();
    const { name, degree, certificate, cgpa, resume } = profileForm;

    if (!name || !degree || !certificate || !cgpa || !resume) {
      setFeedback('Please complete all profile fields.');
      return;
    }

    const cgpaValue = parseFloat(cgpa);
    if (Number.isNaN(cgpaValue) || cgpaValue < 0 || cgpaValue > 10) {
      setFeedback('Enter a valid CGPA between 0 and 10.');
      return;
    }

    const savedProfiles = JSON.parse(localStorage.getItem(PROFILE_STORAGE_KEY) || '{}');
    const nextProfile = { name, degree, certificate, cgpa, resume, email: studentEmail };
    const nextProfiles = { ...savedProfiles, [studentEmail]: nextProfile };
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(nextProfiles));
    window.dispatchEvent(new CustomEvent('placement-student-profiles-changed', { detail: nextProfiles }));
    setProfile(nextProfile);
    setFeedback('Profile saved successfully.');
    setActiveTab('dashboard');
  };

  const filteredCompanies = profileComplete
    ? companies.filter((company) => {
        const min = parseFloat(company.cgpaMin || '0');
        const studentCgpa = parseFloat(profile.cgpa || '0');
        return !Number.isNaN(studentCgpa) && !Number.isNaN(min) && studentCgpa >= min;
      })
    : [];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800 antialiased">
      {/* Top Header Bar */}
      <header className="bg-white border-b border-slate-100 h-16 fixed top-0 left-0 right-0 z-10 flex items-center justify-between px-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 text-white p-2 rounded-xl">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
            </svg>
          </div>
          <div>
            <h1 className="text-md font-bold tracking-tight text-slate-900">Campus Placement</h1>
            <p className="text-xs text-slate-400 font-medium">Student Portal</p>
          </div>
        </div>

        <button
          onClick={onLogout}
          className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          Logout
        </button>
      </header>

      <div className="flex pt-16 flex-1">
        {/* Navigation Sidebar */}
        <nav className="w-64 bg-white border-r border-slate-100 fixed top-16 bottom-0 left-0 p-4 flex flex-col gap-1 z-10">
          <button
            onClick={() => setActiveTab(profileComplete ? 'dashboard' : 'profile')}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
              activeTab === 'dashboard'
                ? 'bg-blue-50 text-blue-600'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2V16zM14 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2V16z" />
            </svg>
            Dashboard
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
              activeTab === 'profile'
                ? 'bg-blue-50 text-blue-600'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            Profile
          </button>
        </nav>

        {/* Dynamic Main Workspace Content */}
        <main className="ml-64 flex-1 p-8 bg-slate-50/50 overflow-y-auto">
          {activeTab === 'dashboard' ? (
            <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
              {/* Dashboard Headline Section */}
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Dashboard</h2>
                <p className="text-sm text-slate-500 mt-1">Welcome back, {studentName}! Here's your placement overview</p>
              </div>

              {/* Grid 1: Metric KPI Blocks */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {metrics.map((item, idx) => (
                  <div key={idx} className="bg-white border border-slate-100 rounded-2xl p-5 flex justify-between items-start shadow-sm hover:shadow-md transition-shadow">
                    <div className="space-y-1">
                      <span className="text-xs font-semibold tracking-wide text-slate-400 block uppercase">{item.title}</span>
                      <span className="text-3xl font-bold text-slate-900 block">{item.value}</span>
                      <span className="text-xs font-medium text-slate-400 block pt-1">{item.sub}</span>
                    </div>
                    <div className={`p-3 rounded-xl text-xl ${item.color}`}>
                      {item.icon}
                    </div>
                  </div>
                ))}
              </div>

              {/* Grid 2: Sub-sections (Interviews & Notifications) */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
{/* Eligible Companies Block */}
                <div className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
                  <div className="flex justify-between items-center pb-4 mb-4 border-b border-slate-50">
                    <div>
                      <h3 className="text-md font-bold text-slate-900 flex items-center gap-2">
                        Eligible Companies
                      </h3>
                      <p className="text-sm text-slate-500">Apply only to companies you meet the CGPA range for.</p>
                    </div>
                    <span className="text-slate-400 text-sm">{filteredCompanies.length} eligible</span>
                  </div>

                  <div className="space-y-4">
                    {filteredCompanies.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
                        {profileComplete
                          ? 'No eligible companies match your CGPA yet.'
                          : 'Complete your profile to see eligible companies.'}
                      </div>
                    ) : (
                      filteredCompanies.map((company) => {
                        const applied = applications.some((item) => item.companyId === company.id);
                        return (
                          <div key={company.id} className="rounded-3xl border border-slate-100 bg-slate-50 p-5">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                              <div>
                                <p className="font-semibold text-slate-900">{company.name}</p>
                                <p className="text-sm text-slate-500">{company.position} • {company.location}</p>
                                <p className="text-sm text-slate-500">Package: {company.package}</p>
                                <p className="text-sm text-slate-500">CGPA range: {company.cgpaMin || '0'} - {company.cgpaMax || '10'}</p>
                              </div>
                              <div className="flex items-center gap-3">
                                <button
                                  type="button"
                                  onClick={() => handleApply(company)}
                                  disabled={applied}
                                  className={`rounded-2xl px-4 py-2 text-sm font-semibold transition ${
                                    applied
                                      ? 'bg-slate-200 text-slate-600 cursor-not-allowed'
                                      : 'bg-slate-900 text-white hover:bg-slate-700'
                                  }`}
                                >
                                  {applied ? 'Applied' : 'Apply'}
                                </button>
                                <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] ${
                                  company.status === 'Open' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-200 text-slate-600'
                                }`}>{company.status}</span>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Notifications Block */}
                <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
                  <div className="flex justify-between items-center pb-4 mb-4 border-b border-slate-50">
                    <h3 className="text-md font-bold text-slate-900 flex items-center gap-2">
                      Notifications
                    </h3>
                    <span className="text-slate-400 text-sm">🔔</span>
                  </div>

                  <div className="space-y-4">
                    {notifications.map((item, idx) => (
                      <div key={idx} className="flex gap-3 items-start p-3 hover:bg-slate-50/80 rounded-xl transition-colors">
                        <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${item.dotColor}`} />
                        <div className="space-y-1">
                          <p className="text-xs font-semibold text-slate-700 leading-relaxed">
                            {item.text}
                          </p>
                          <span className="text-[10px] font-medium text-slate-400 block">
                            {item.time}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

            </div>
          ) : (
            /* Profile View Shell */
            <div className="max-w-3xl mx-auto space-y-8 animate-fade-in">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">My Profile</h2>
                <p className="text-sm text-slate-500 mt-1">Manage your academic and personal information for placements</p>
              </div>

              <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-6">
                <div className="flex items-center gap-4 pb-6 border-b border-slate-100">
                  <div className="w-16 h-16 bg-slate-100 border border-slate-200 rounded-full flex items-center justify-center text-xl text-slate-500 font-bold">
                    🎓
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">Complete Your Profile</h3>
                    <p className="text-xs text-slate-400 font-medium">Profile required before accessing your dashboard.</p>
                  </div>
                </div>

                <form className="space-y-6" onSubmit={handleProfileSubmit}>
                  <div className="grid grid-cols-1 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-400 uppercase">Full Name</label>
                      <input
                        name="name"
                        value={profileForm.name}
                        onChange={handleProfileChange}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500"
                        placeholder="Your Name"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-400 uppercase">Degree / Certificate</label>
                      <input
                        name="degree"
                        value={profileForm.degree}
                        onChange={handleProfileChange}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500"
                        placeholder="B.Tech in Computer Science"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-400 uppercase">CGPA</label>
                      <input
                        name="cgpa"
                        type="number"
                        step="0.01"
                        min="0"
                        max="10"
                        value={profileForm.cgpa}
                        onChange={handleProfileChange}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500"
                        placeholder="8.0"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-400 uppercase">Certificate</label>
                      <input
                        name="certificate"
                        value={profileForm.certificate}
                        onChange={handleProfileChange}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500"
                        placeholder="Diploma / Bachelor Degree"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-400 uppercase">Resume Link</label>
                      <input
                        name="resume"
                        value={profileForm.resume}
                        onChange={handleProfileChange}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500"
                        placeholder="Resume URL or summary"
                      />
                    </div>
                  </div>

                  {feedback ? (
                    <div className="rounded-2xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
                      {feedback}
                    </div>
                  ) : null}

                  <button
                    type="submit"
                    className="w-full rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                  >
                    Save Profile and Continue
                  </button>
                </form>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}