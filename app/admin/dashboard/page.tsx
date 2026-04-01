"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { 
  FiUsers, 
  FiTool, 
  FiMapPin, 
  FiCheckCircle,
  FiAlertCircle 
} from "react-icons/fi";

interface DashboardStats {
  totalUsers: number;
  totalStaff: number;
  totalToilets: number;
  usableToilets: number;
}

interface Toilet {
  id: string;
  name: string | null;
  location: string | null;
  status: 'usable' | 'maintenance' | string;
  capacity?: number | null;
  region?: string | null;
  created_at?: string;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    totalStaff: 0,
    totalToilets: 0,
    usableToilets: 0,
  });
  
  const [toilets, setToilets] = useState<Toilet[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async (): Promise<void> => {
    try {
      setLoading(true);
      
      // Fetch statistics
      const [
        { count: usersCount },
        { count: staffCount },
        { count: toiletsCount },
        { count: usableToiletsCount }
      ] = await Promise.all([
        supabase.from("users").select("*", { count: "exact", head: true }).eq("role", "user"),
        supabase.from("users").select("*", { count: "exact", head: true }).eq("role", "maintenance"),
        supabase.from("toilets").select("*", { count: "exact", head: true }),
        supabase.from("toilets").select("*", { count: "exact", head: true }).eq("status", "usable")
      ]);

      // Fetch toilets list
      const { data: toiletsData, error } = await supabase
        .from("toilets")
        .select("*")
        .order('created_at', { ascending: false });

      if (error) {
        console.error("Error fetching toilets:", error);
      }

      setStats({
        totalUsers: usersCount || 0,
        totalStaff: staffCount || 0,
        totalToilets: toiletsCount || 0,
        usableToilets: usableToiletsCount || 0,
      });
      
      setToilets(toiletsData || []);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  // Stat Card Component
  const StatCard = ({ title, value, color, icon: Icon }: { 
    title: string; 
    value: number; 
    color: string; 
    icon: React.ElementType;
  }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-white dark:bg-neutral-900 rounded-xl p-6 border border-gray-200 dark:border-neutral-800 shadow-sm hover:shadow-md transition-shadow"
      style={{ borderLeftWidth: 4, borderLeftColor: color }}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">{title}</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{value}</p>
        </div>
        <div 
          className="w-12 h-12 rounded-full flex items-center justify-center"
          style={{ backgroundColor: `${color}20` }}
        >
          <Icon className="w-6 h-6" style={{ color }} />
        </div>
      </div>
    </motion.div>
  );

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent"></div>
          <p className="mt-3 text-gray-500 dark:text-gray-400">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="flex-1 bg-gray-50 dark:bg-neutral-900 min-h-screen"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Public Toilet Management System
          </p>
        </motion.div>

        {/* Stats Cards - 2x2 Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard 
            title="Total Users" 
            value={stats.totalUsers}
            color="#3b82f6"
            icon={FiUsers}
          />
          <StatCard 
            title="Staff" 
            value={stats.totalStaff}
            color="#8b5cf6"
            icon={FiTool}
          />
          <StatCard 
            title="Total Toilets" 
            value={stats.totalToilets}
            color="#f59e0b"
            icon={FiMapPin}
          />
          <StatCard 
            title="Usable" 
            value={stats.usableToilets}
            color="#10b981"
            icon={FiCheckCircle}
          />
        </div>

        {/* Toilets List Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-neutral-900 rounded-xl border border-gray-200 dark:border-neutral-800 shadow-sm overflow-hidden"
        >
          {/* List Header */}
          <div className="px-6 py-4 border-b border-gray-200 dark:border-neutral-800">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Toilet Status
              </h2>
              <div className="bg-gray-100 dark:bg-neutral-800 px-3 py-1 rounded-full">
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {toilets.length} Total
                </span>
              </div>
            </div>
          </div>

          {/* Table */}
          {toilets.length === 0 ? (
            <div className="p-12 text-center">
              <FiAlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-500 dark:text-gray-400">No toilets found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                {/* Table Header */}
                <thead className="bg-gray-50 dark:bg-neutral-800/50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Toilet
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Location
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Status
                    </th>
                  </tr>
                </thead>
                
                {/* Table Body */}
                <tbody className="divide-y divide-gray-200 dark:divide-neutral-800">
                  {toilets.slice(0, 5).map((toilet: Toilet, index) => (
                    <motion.tr
                      key={toilet.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="hover:bg-gray-50 dark:hover:bg-neutral-800/50 transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                          {toilet.name || 'N/A'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          {toilet.location || 'N/A'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <span className={`inline-flex items-center px-2.5 py-1.5 rounded-full text-xs font-medium ${
                          toilet.status === 'usable' 
                            ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                            : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                        }`}>
                          {toilet.status === 'usable' ? '✅ Usable' : '🔧 Maintenance'}
                        </span>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>

              {/* Show More Link */}
              {toilets.length > 5 && (
                <div className="px-6 py-4 border-t border-gray-200 dark:border-neutral-800">
                  <button className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium">
                    View all {toilets.length} toilets →
                  </button>
                </div>
              )}
            </div>
          )}
        </motion.div>

        {/* Quick Stats Summary */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4"
        >
          <div className="bg-white dark:bg-neutral-900 rounded-lg p-4 border border-gray-200 dark:border-neutral-800">
            <p className="text-sm text-gray-600 dark:text-gray-400">Usable Rate</p>
            <p className="text-xl font-bold text-gray-900 dark:text-white">
              {stats.totalToilets > 0 
                ? Math.round((stats.usableToilets / stats.totalToilets) * 100) 
                : 0}%
            </p>
          </div>
          <div className="bg-white dark:bg-neutral-900 rounded-lg p-4 border border-gray-200 dark:border-neutral-800">
            <p className="text-sm text-gray-600 dark:text-gray-400">Staff per Toilet</p>
            <p className="text-xl font-bold text-gray-900 dark:text-white">
              {stats.totalToilets > 0 
                ? (stats.totalStaff / stats.totalToilets).toFixed(1) 
                : 0}
            </p>
          </div>
          <div className="bg-white dark:bg-neutral-900 rounded-lg p-4 border border-gray-200 dark:border-neutral-800">
            <p className="text-sm text-gray-600 dark:text-gray-400">Maintenance Needed</p>
            <p className="text-xl font-bold text-red-600 dark:text-red-400">
              {stats.totalToilets - stats.usableToilets}
            </p>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}