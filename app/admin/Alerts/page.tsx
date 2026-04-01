"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/lib/supabase";
import {
  FiAlertCircle,
  FiPlus,
  FiTrash2,
  FiClock,
  FiRefreshCw,
  FiArrowDown,
  FiArrowUp,
  FiX,
  FiBellOff,
} from "react-icons/fi";

interface Alert {
  id: number;
  alert: string;
  created_at: string;
}

function Alerts() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  // Modal states
  const [modalVisible, setModalVisible] = useState(false);
  const [alertText, setAlertText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  
  // Filter/Sort states
  const [sortDescending, setSortDescending] = useState(true);

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    try {
      const { data, error } = await supabase
        .from("alerts")
        .select("*")
        .order("created_at", { ascending: !sortDescending });

      if (error) throw error;
      setAlerts(data || []);
    } catch (error) {
      console.error("Error fetching alerts:", error);
      alert("Failed to load alerts");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchAlerts();
  };

  const createAlert = async () => {
    if (!alertText.trim()) {
      alert("Please enter an alert message");
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase
        .from("alerts")
        .insert({
          alert: alertText.trim(),
          created_at: new Date().toISOString(),
        });

      if (error) throw error;

      alert("Alert created successfully");
      setAlertText("");
      setModalVisible(false);
      fetchAlerts();
    } catch (error) {
      console.error("Error creating alert:", error);
      alert("Failed to create alert");
    } finally {
      setSubmitting(false);
    }
  };

  const deleteAlert = async (id: number) => {
    if (window.confirm("Are you sure you want to delete this alert?")) {
      try {
        const { error } = await supabase
          .from("alerts")
          .delete()
          .eq("id", id);

        if (error) throw error;
        
        alert("Alert deleted successfully");
        fetchAlerts();
      } catch (error) {
        console.error("Error deleting alert:", error);
        alert("Failed to delete alert");
      }
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const toggleSort = () => {
    setSortDescending(!sortDescending);
    setAlerts([...alerts].reverse());
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent"></div>
          <p className="mt-3 text-gray-500">Loading alerts...</p>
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
      {/* Header */}
      <div className="bg-white dark:bg-neutral-900 border-b border-gray-200 dark:border-neutral-800 px-4 sm:px-6 lg:px-8 py-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
                Alerts
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                {alerts.length} active {alerts.length === 1 ? 'alert' : 'alerts'}
              </p>
            </div>
            
            <button
              onClick={() => setModalVisible(true)}
              className="inline-flex items-center justify-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-colors duration-200"
            >
              <FiPlus className="w-5 h-5 mr-2" />
              New Alert
            </button>
          </div>

          {/* Sort and Filter Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mt-6">
            <button
              onClick={toggleSort}
              className="inline-flex items-center px-3 py-2 bg-gray-100 dark:bg-neutral-800 hover:bg-gray-200 dark:hover:bg-neutral-700 rounded-lg text-sm transition-colors duration-200"
            >
              {sortDescending ? (
                <FiArrowDown className="w-4 h-4 mr-2 text-gray-600 dark:text-gray-400" />
              ) : (
                <FiArrowUp className="w-4 h-4 mr-2 text-gray-600 dark:text-gray-400" />
              )}
              <span className="text-gray-700 dark:text-gray-300">
                {sortDescending ? "Newest First" : "Oldest First"}
              </span>
            </button>
            
            <button
              onClick={onRefresh}
              disabled={refreshing}
              className="inline-flex items-center justify-center p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              <FiRefreshCw className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Alerts List */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-4">
          <AnimatePresence mode="popLayout">
            {alerts.length > 0 ? (
              alerts.map((alert, index) => (
                <motion.div
                  key={alert.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -100 }}
                  transition={{ duration: 0.3 }}
                  className="bg-white dark:bg-neutral-900 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-neutral-800 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start gap-4">
                    {/* Alert Icon */}
                    <div className="flex-shrink-0">
                      <div className="w-10 h-10 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center">
                        <FiAlertCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
                      </div>
                    </div>

                    {/* Alert Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                        <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                          Alert #{alerts.length - index}
                        </h3>
                        <div className="flex items-center space-x-4">
                          <span className="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">
                            {formatDate(alert.created_at)}
                          </span>
                          <button
                            onClick={() => deleteAlert(alert.id)}
                            className="text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 transition-colors"
                          >
                            <FiTrash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      
                      <p className="text-gray-800 dark:text-gray-200 mt-2">
                        {alert.alert}
                      </p>

                      {/* Timestamp */}
                      <div className="flex items-center mt-3 text-xs text-gray-400 dark:text-gray-500">
                        <FiClock className="w-3 h-3 mr-1" />
                        <span>{new Date(alert.created_at).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-white dark:bg-neutral-900 rounded-2xl p-12 text-center border border-gray-200 dark:border-neutral-800"
              >
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 dark:bg-neutral-800 rounded-full mb-4">
                  <FiBellOff className="w-8 h-8 text-gray-500 dark:text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  No alerts
                </h3>
                <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto">
                  No alerts have been created yet. Click "New Alert" to create your first alert.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Create Alert Modal */}
      <AnimatePresence>
        {modalVisible && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModalVisible(false)}
              className="fixed inset-0 bg-black/50 z-40"
            />

            {/* Modal */}
            <motion.div
              initial={{ opacity: 0, y: "100%" }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="fixed bottom-0 left-0 right-0 bg-white dark:bg-neutral-900 rounded-t-3xl p-6 z-50 max-w-lg mx-auto"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  Create New Alert
                </h2>
                <button
                  onClick={() => setModalVisible(false)}
                  className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 rounded-lg hover:bg-gray-100 dark:hover:bg-neutral-800 transition-colors"
                >
                  <FiX className="w-5 h-5" />
                </button>
              </div>

              {/* Alert Input */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Alert Message
                </label>
                <textarea
                  className="w-full border border-gray-200 dark:border-neutral-700 rounded-xl p-4 text-gray-900 dark:text-white bg-white dark:bg-neutral-900 min-h-[120px] focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400"
                  placeholder="Enter alert message..."
                  value={alertText}
                  onChange={(e) => setAlertText(e.target.value)}
                  rows={4}
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                  This alert will be visible to all users
                </p>
              </div>

              {/* Preview */}
              {alertText.trim() !== "" && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="mb-6 p-4 bg-gray-50 dark:bg-neutral-800 rounded-xl"
                >
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Preview:</p>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center flex-shrink-0">
                      <FiAlertCircle className="w-4 h-4 text-red-600 dark:text-red-400" />
                    </div>
                    <p className="text-gray-800 dark:text-gray-200 flex-1 text-sm">
                      {alertText}
                    </p>
                  </div>
                </motion.div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => {
                    setModalVisible(false);
                    setAlertText("");
                  }}
                  className="flex-1 px-4 py-3 bg-gray-100 dark:bg-neutral-800 hover:bg-gray-200 dark:hover:bg-neutral-700 text-gray-700 dark:text-gray-300 rounded-xl font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={createAlert}
                  disabled={submitting || !alertText.trim()}
                  className={`flex-1 px-4 py-3 rounded-xl font-medium text-white transition-colors ${
                    submitting || !alertText.trim()
                      ? "bg-blue-400 dark:bg-blue-500/50 cursor-not-allowed"
                      : "bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-700"
                  }`}
                >
                  {submitting ? (
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                    </div>
                  ) : (
                    "Create Alert"
                  )}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Floating Action Button */}
      {!modalVisible && (
        <motion.button
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          exit={{ scale: 0 }}
          onClick={() => setModalVisible(true)}
          className="fixed bottom-6 right-6 bg-blue-600 hover:bg-blue-700 text-white w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-colors duration-200 z-30"
        >
          <FiPlus className="w-6 h-6" />
        </motion.button>
      )}
    </motion.div>
  );
}

export default Alerts;