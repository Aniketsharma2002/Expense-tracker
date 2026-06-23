import { useState, useRef, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
export default function Login({ onSwitch }) {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const inputRef = useRef(null);
  useEffect(() => {
    inputRef.current?.focus();
  }, []);
  const handleLogin = () => {
    const success = login(email, password);
    if (!success) alert("Invalid credentials");
  };
  return <div className="flex items-center justify-center h-screen bg-gradient-to-br from-slate-100 to-slate-300">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-[350px]">
        <h2 className="text-2xl font-bold text-center mb-6 text-slate-700">
          Login
        </h2>

        <input
    ref={inputRef}
    autoFocus
    value={email}
    onChange={(e) => setEmail(e.target.value)}
    className="w-full p-3 mb-4 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
    placeholder="Email"
  />

        <input
    type="password"
    value={password}
    onChange={(e) => setPassword(e.target.value)}
    className="w-full p-3 mb-4 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
    placeholder="Password"
  />

        <button
    onClick={handleLogin}
    className="w-full bg-blue-500 hover:bg-blue-600 text-white p-3 rounded-lg transition"
  >
          Login
        </button>

        <p
    onClick={onSwitch}
    className="text-center mt-4 text-sm text-blue-500 cursor-pointer hover:underline"
  >
          Don't have an account? Signup
        </p>
      </div>
    </div>;
}
