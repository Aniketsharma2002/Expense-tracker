import { useState } from "react";
import { useAuth } from "../context/AuthContext";
export default function Signup({ onSwitch }) {
  const { signup } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const handleSignup = () => {
    if (!signup(email, password)) {
      alert("Please enter a valid email and password.");
      return;
    }
    onSwitch();
  };
  return <div className="flex items-center justify-center h-screen bg-gradient-to-br from-slate-100 to-slate-300">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-[350px]">
        <h2 className="text-2xl font-bold text-center mb-6 text-slate-700">
          Signup
        </h2>

        <input
    className="w-full p-3 mb-4 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
    placeholder="Email"
    onChange={(e) => setEmail(e.target.value)}
  />

        <input
    type="password"
    className="w-full p-3 mb-4 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
    placeholder="Password"
    onChange={(e) => setPassword(e.target.value)}
  />

        <button
    onClick={handleSignup}
    className="w-full bg-green-500 hover:bg-green-600 text-white p-3 rounded-lg transition"
  >
          Signup
        </button>

        <p
    onClick={onSwitch}
    className="text-center mt-4 text-sm text-blue-500 cursor-pointer hover:underline"
  >
          Already have an account? Login
        </p>
      </div>
    </div>;
}
