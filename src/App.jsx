import React, { useState, useEffect } from "react";
import { auth } from "./firebase"; // Import Auth
import { onAuthStateChanged, signOut } from "firebase/auth"; // Import Firebase methods
import AdminLogin from "./AdminLogin"; // Import the Login Screen
import DoctorsManager from "./DoctorsManager";
import AppointmentsManager from "./AppointmentsManager";
import { LayoutDashboard, Stethoscope, CalendarDays, LogOut, Loader2 } from "lucide-react";

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("dashboard");

  // 1. Check Authentication Status
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // 2. Handle Logout
  const handleLogout = async () => {
    await signOut(auth);
  };

  // 3. Loading State (Show spinner while Firebase checks auth)
  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-100">
        <Loader2 className="animate-spin text-teal-600" size={48} />
      </div>
    );
  }

  // 4. Protected Route: If no user, show Login Screen
  if (!user) {
    return <AdminLogin />;
  }

  // 5. Sidebar Navigation Item
  const NavItem = ({ id, label, icon: Icon }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors duration-200 ${
        activeTab === id
          ? "bg-teal-700 text-white shadow-lg"
          : "text-teal-100 hover:bg-teal-800 hover:text-white"
      }`}
    >
      <Icon size={20} />
      <span className="font-medium">{label}</span>
    </button>
  );

  // 6. Main Dashboard Layout (Only shown if logged in)
  return (
    <div className="flex h-screen bg-gray-100 font-sans">
      
      {/* Sidebar */}
      <aside className="w-64 bg-teal-900 text-white flex flex-col shadow-2xl">
        <div className="p-6 border-b border-teal-800">
          <div className="flex items-center gap-3">
            <div className="bg-white p-2 rounded-lg">
              <img 
                src="https://cdn-icons-png.flaticon.com/512/3004/3004458.png" 
                alt="Logo" 
                className="w-6 h-6"
              />
            </div>
            <h1 className="text-xl font-bold tracking-wide">Sehat AI Admin</h1>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <NavItem id="dashboard" label="Overview" icon={LayoutDashboard} />
          <NavItem id="doctors" label="Manage Doctors" icon={Stethoscope} />
          <NavItem id="appointments" label="Appointments" icon={CalendarDays} />
        </nav>

        <div className="p-4 border-t border-teal-800">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-red-200 hover:bg-red-900/30 hover:text-red-100 rounded-lg transition-colors"
          >
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto">
        <header className="bg-white shadow-sm px-8 py-4 flex justify-between items-center sticky top-0 z-10">
          <h2 className="text-2xl font-bold text-gray-800 capitalize">
            {activeTab.replace('-', ' ')}
          </h2>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-500">{user.email}</span>
            <div className="w-10 h-10 bg-teal-100 rounded-full flex items-center justify-center text-teal-700 font-bold border-2 border-white shadow-sm">
              A
            </div>
          </div>
        </header>

        <div className="p-8">
          {activeTab === "dashboard" && (
            <DashboardOverview setActiveTab={setActiveTab} />
          )}
          {activeTab === "doctors" && <DoctorsManager />}
          {activeTab === "appointments" && <AppointmentsManager />}
        </div>
      </main>
    </div>
  );
}

// Simple Dashboard Home Component
const DashboardOverview = ({ setActiveTab }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    <div 
      onClick={() => setActiveTab('doctors')}
      className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow cursor-pointer border-l-4 border-teal-500"
    >
      <div className="flex justify-between items-start">
        <div>
          <p className="text-gray-500 text-sm font-medium">Total Doctors</p>
          <h3 className="text-3xl font-bold text-gray-800 mt-2">Manage</h3>
        </div>
        <div className="p-3 bg-teal-50 rounded-lg text-teal-600">
          <Stethoscope size={24} />
        </div>
      </div>
      <p className="text-teal-600 text-sm mt-4 font-medium">View all doctors &rarr;</p>
    </div>

    <div 
      onClick={() => setActiveTab('appointments')}
      className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow cursor-pointer border-l-4 border-blue-500"
    >
      <div className="flex justify-between items-start">
        <div>
          <p className="text-gray-500 text-sm font-medium">Appointments</p>
          <h3 className="text-3xl font-bold text-gray-800 mt-2">View</h3>
        </div>
        <div className="p-3 bg-blue-50 rounded-lg text-blue-600">
          <CalendarDays size={24} />
        </div>
      </div>
      <p className="text-blue-600 text-sm mt-4 font-medium">Check schedule &rarr;</p>
    </div>
  </div>
);

export default App;