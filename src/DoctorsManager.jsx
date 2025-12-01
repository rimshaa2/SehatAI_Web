import React, { useState, useEffect } from "react";
import { db } from "./firebase";
import { collection, getDocs, addDoc, deleteDoc, doc } from "firebase/firestore";
import { Trash2, Plus, UserPlus } from "lucide-react";

export default function DoctorsManager() {
  const [doctors, setDoctors] = useState([]);
  const [newDoc, setNewDoc] = useState({
    name: "",
    specialty: "",
    category: "General",
    price: "",
    image: "https://randomuser.me/api/portraits/men/1.jpg", // Default placeholder
    rating: 4.5,
    isAvailable: true,
  });

  // 1. Fetch Doctors
  const fetchDoctors = async () => {
    const querySnapshot = await getDocs(collection(db, "doctors"));
    const list = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    setDoctors(list);
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  // 2. Add Doctor
  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newDoc.name || !newDoc.specialty) return alert("Fill all fields");

    await addDoc(collection(db, "doctors"), {
      ...newDoc,
      priceValue: Number(newDoc.price), // Important for sorting
      price: `Rs. ${newDoc.price}`,
    });
    
    alert("Doctor Added!");
    setNewDoc({ ...newDoc, name: "", specialty: "", price: "" }); // Reset form
    fetchDoctors(); // Refresh list
  };

  // 3. Delete Doctor
  const handleDelete = async (id) => {
    if(window.confirm("Are you sure?")) {
      await deleteDoc(doc(db, "doctors", id));
      fetchDoctors();
    }
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold mb-6 text-teal-700">Doctors Management</h1>

      {/* Add Doctor Form */}
      <div className="bg-white p-6 rounded-xl shadow-md mb-8">
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <UserPlus size={20} /> Add New Doctor
        </h2>
        <form onSubmit={handleAdd} className="grid grid-cols-2 gap-4">
          <input 
            className="border p-2 rounded" 
            placeholder="Dr. Name" 
            value={newDoc.name} 
            onChange={e => setNewDoc({...newDoc, name: e.target.value})} 
          />
          <input 
            className="border p-2 rounded" 
            placeholder="Specialty (e.g. Cardiologist)" 
            value={newDoc.specialty} 
            onChange={e => setNewDoc({...newDoc, specialty: e.target.value})} 
          />
          <select 
            className="border p-2 rounded"
            value={newDoc.category}
            onChange={e => setNewDoc({...newDoc, category: e.target.value})}
          >
            <option>Ear, Nose & Throat</option>
            <option>Dental</option>
            <option>Mental wellness</option>
            <option>Bones</option>
          </select>
          <input 
            className="border p-2 rounded" 
            placeholder="Price (Numeric)" 
            type="number"
            value={newDoc.price} 
            onChange={e => setNewDoc({...newDoc, price: e.target.value})} 
          />
          <input 
            className="border p-2 rounded col-span-2" 
            placeholder="Image URL" 
            value={newDoc.image} 
            onChange={e => setNewDoc({...newDoc, image: e.target.value})} 
          />
          <button className="bg-teal-600 text-white py-2 rounded col-span-2 hover:bg-teal-700">
            Add Doctor
          </button>
        </form>
      </div>

      {/* Doctors List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {doctors.map((doc) => (
          <div key={doc.id} className="bg-white p-4 rounded-xl shadow flex items-center justify-between">
            <div className="flex items-center gap-4">
              <img src={doc.image} alt={doc.name} className="w-16 h-16 rounded-full object-cover" />
              <div>
                <h3 className="font-bold text-lg">{doc.name}</h3>
                <p className="text-gray-500 text-sm">{doc.specialty}</p>
                <span className="bg-teal-100 text-teal-800 text-xs px-2 py-1 rounded-full mt-1 inline-block">
                  {doc.category}
                </span>
              </div>
            </div>
            <button 
              onClick={() => handleDelete(doc.id)} 
              className="text-red-500 hover:bg-red-50 p-2 rounded-full"
            >
              <Trash2 size={20} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}