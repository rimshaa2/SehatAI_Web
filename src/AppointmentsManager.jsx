import React, { useState, useEffect } from "react";
import { db } from "./firebase";
import { collection, getDocs, updateDoc, doc } from "firebase/firestore";
import { Calendar, CheckCircle, XCircle, Clock } from "lucide-react";

export default function AppointmentsManager() {
  const [appointments, setAppointments] = useState([]);

  const fetchAppointments = async () => {
    const querySnapshot = await getDocs(collection(db, "appointments"));
    const list = querySnapshot.docs.map(d => ({ id: d.id, ...d.data() }));
    // Sort by date (newest first)
    list.sort((a, b) => b.createdAt?.seconds - a.createdAt?.seconds);
    setAppointments(list);
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const updateStatus = async (id, status) => {
    await updateDoc(doc(db, "appointments", id), { status });
    fetchAppointments(); // Refresh
  };

  const getStatusColor = (status) => {
    if (status === 'completed') return 'bg-green-100 text-green-800';
    if (status === 'cancelled') return 'bg-red-100 text-red-800';
    return 'bg-blue-100 text-blue-800';
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold mb-6 text-teal-700">Appointments</h1>

      <div className="overflow-x-auto bg-white rounded-xl shadow">
        <table className="w-full text-left">
          <thead className="bg-gray-100 border-b">
            <tr>
              <th className="p-4">Patient ID</th>
              <th className="p-4">Doctor</th>
              <th className="p-4">Date & Time</th>
              <th className="p-4">Status</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((appt) => (
              <tr key={appt.id} className="border-b hover:bg-gray-50">
                <td className="p-4 font-mono text-sm text-gray-500">
                  {appt.userId?.slice(0, 6)}...
                </td>
                <td className="p-4">
                  <div className="font-bold">{appt.doctorName}</div>
                  <div className="text-xs text-gray-500">{appt.doctorSpecialty}</div>
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-2">
                    <Calendar size={14} /> {appt.date}
                  </div>
                  <div className="flex items-center gap-2 text-gray-500 text-sm">
                    <Clock size={14} /> {appt.time}
                  </div>
                </td>
                <td className="p-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${getStatusColor(appt.status)}`}>
                    {appt.status}
                  </span>
                </td>
                <td className="p-4 flex gap-2">
                  {appt.status === 'upcoming' && (
                    <>
                      <button 
                        onClick={() => updateStatus(appt.id, 'completed')}
                        className="p-2 bg-green-500 text-white rounded hover:bg-green-600"
                        title="Mark Completed"
                      >
                        <CheckCircle size={16} />
                      </button>
                      <button 
                        onClick={() => updateStatus(appt.id, 'cancelled')}
                        className="p-2 bg-red-500 text-white rounded hover:bg-red-600"
                        title="Cancel"
                      >
                        <XCircle size={16} />
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}