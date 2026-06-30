import React, { useEffect, useState } from "react";

const DRIVES_KEY = "placement-drives";

export default function TrainerPortal({ trainerName = "Trainer", onLogout }) {
  const [drives, setDrives] = useState([]);

  useEffect(() => {
    const savedDrives = JSON.parse(localStorage.getItem(DRIVES_KEY) || "[]");
    setDrives(savedDrives);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800 antialiased">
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
            <p className="text-xs text-slate-400 font-medium">Trainer Dashboard</p>
          </div>
        </div>

        <button
          onClick={onLogout}
          className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Logout
        </button>
      </header>

      <main className="pt-20 px-6 pb-8 lg:px-10">
        <div className="mx-auto max-w-6xl space-y-8">
          <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Welcome, {trainerName}</h2>
                <p className="text-sm text-slate-500 mt-1">Here are your assigned placement drives.</p>
              </div>
              <div className="rounded-3xl bg-slate-50 px-4 py-3 text-sm text-slate-600">Drives available: {drives.length}</div>
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {drives.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                No placement drives available.
              </div>
            ) : (
              drives.map((drive) => (
                <div key={drive.id} className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-lg font-semibold text-slate-900">{drive.company}</p>
                      <p className="text-sm text-slate-500">{drive.job}</p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase ${
                      drive.status === "Open" ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-600"
                    }`}>
                      {drive.status}
                    </span>
                  </div>
                  <div className="mt-4 space-y-2 text-sm text-slate-500">
                    <div>Location: {drive.location}</div>
                    <div>Date: {drive.date}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
