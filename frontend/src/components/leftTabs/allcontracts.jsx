import React, { useEffect, useState } from 'react'
import {
  FileText,
  Search,
  Plus,
  ShieldAlert,
  CheckCircle2,
  Clock,
  Eye,
  Trash2,
} from "lucide-react";
import axios from 'axios'
import { useNavigate } from 'react-router-dom';

const allcontracts = () => {
  const url = "http://localhost:5000/auth";
  const navigate = useNavigate();
  const [contracts, setContracts] = useState([]);
  const [totalhigh, setTotalhigh] = useState(0);
  const [totalreviewed, setTotalreviewed] = useState(0);
  const [searchvalue, setSearchvalue] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    axios.get(`${url}/getallcontracts`, { withCredentials: true }).then((res) => {
      setContracts(res.data.data);
      let high = 0;
      let reviewed = 0;
      res.data.data.map((contract) => {
        if (contract.risk_level === "High") {
          high++;
        }
        if (contract.status === "reviewed") {
          reviewed++;
        }
      });
      setTotalhigh(high);
      setTotalreviewed(reviewed);
    }).catch((error) => {
      console.error(error);
    })

  }, [])

  const handledelete = async (id) => {
    let a = confirm("Delete this contract report? This action cannot be undone.")
    if (!a) return;
    try {
      await axios.post(`${url}/deletecontract`, { id }, { withCredentials: true }).then((res) => {
        alert(res.data.message);
        setContracts((prev) => prev.filter(contract => contract.id !== id));
      })

    } catch (err) {
      console.error(err);
    }
  }

  const filteredContracts = contracts.filter((contract) => {
    if (!searchvalue.trim() || searchvalue === "All") {
      if (!search.trim()) {
        return true;
      }
      return contract.filename.toLowerCase().includes(search.toLowerCase());
    }
    if (contract.risk_level.toLowerCase().includes(searchvalue.toLowerCase())) {
      if (!search.trim()) return true;
      return contract.filename.toLowerCase().includes(search.toLowerCase());
    }
  })


  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              All Contracts
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Browse uploaded agreements, check risk levels, and open past audits.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate(`/dashboard/upload`)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            New Contract Audit
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
                Total Contracts
              </p>
              <p className="text-2xl font-extrabold text-white mt-1">{contracts.length}</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-slate-800/90 border border-slate-700 flex items-center justify-center text-emerald-400">
              <FileText className="w-5 h-5" />
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
                High Risk Flagged
              </p>
              <p className="text-2xl font-extrabold text-rose-400 mt-1">{totalhigh}</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-rose-950/50 border border-rose-500/30 flex items-center justify-center text-rose-400">
              <ShieldAlert className="w-5 h-5" />
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
                Completed Reviews
              </p>
              <p className="text-2xl font-extrabold text-emerald-400 mt-1">{totalreviewed}</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-950/50 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by contract title or file name..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/60"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchvalue("All")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${searchvalue !== "High" && searchvalue !== "Medium" && searchvalue !== "Low"
                  ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/40"
                  : "bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200"
                }`}            >
              All
            </button>
            <button
              type="button"
              onClick={() => setSearchvalue("High")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${searchvalue === "High"
                ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/40"
                : "bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200"
                }`}            >
              High
            </button>
            <button
              type="button"
              onClick={() => setSearchvalue("Medium")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${searchvalue === "Medium"
                ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/40"
                : "bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200"
                }`}            >
              Medium
            </button>
            <button
              type="button"
              onClick={() => setSearchvalue("Low")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${searchvalue === "Low"
                ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/40"
                : "bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200"
                }`}            >
              Low
            </button>
          </div>
        </div>

        <div className="rounded-2xl bg-slate-900/70 border border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400 bg-slate-950/50">
                  <th className="py-3.5 px-5 font-semibold">Contract</th>
                  <th className="py-3.5 px-4 font-semibold">Risk Level</th>
                  <th className="py-3.5 px-4 font-semibold">Status</th>
                  <th className="py-3.5 px-4 font-semibold">Uploaded</th>
                  <th className="py-3.5 px-5 font-semibold text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-sm">
                {filteredContracts.map((contract) => (
                  <tr className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center text-emerald-400 shrink-0">
                          <FileText className="w-4 h-4" />
                        </div>
                        <p className="font-semibold text-white">{contract.filename}</p>
                      </div>
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border bg-rose-950/60 text-rose-300 border-rose-500/30">
                        {contract.risk_level} Level
                      </span>
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {contract.status}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-slate-400 whitespace-nowrap">
                      {new Date(contract.created_at).toLocaleDateString()} {" "}
                      {new Date(contract.created_at).toLocaleTimeString()}
                    </td>
                    <td className="py-4 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => navigate(`/dashboard/result/${contract.id}`)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-white transition cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5 text-emerald-400" />
                          View Report
                        </button>
                        <button
                          type="button"
                          onClick={() => handledelete(contract.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 transition cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

export default allcontracts