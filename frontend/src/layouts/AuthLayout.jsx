import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export const AuthLayout = () => {
  return (
    <div className="relative min-h-screen flex items-center justify-center bg-slate-950 overflow-hidden px-4 py-12 sm:px-6 lg:px-8">
      {/* Decorative Background Blobs */}
      <div className="absolute top-0 -left-4 w-96 h-96 bg-primary-600 rounded-full filter blur-3xl opacity-20 animate-pulse"></div>
      <div className="absolute bottom-0 -right-4 w-96 h-96 bg-indigo-600 rounded-full filter blur-3xl opacity-20 animate-pulse delay-700"></div>

      <div className="w-full max-w-md z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="glass-dark border border-slate-800 rounded-2xl shadow-2xl p-8 space-y-6"
        >
          {/* Header Branding */}
          <div className="text-center space-y-2">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-xl bg-primary-500/10 border border-primary-500/20 text-3xl mb-2">
              🛡️
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              Smart Invigilation
            </h1>
            <p className="text-sm text-slate-400">
              Exam Scheduling & Duty Allocation System
            </p>
          </div>

          {/* Child Routes Render */}
          <Outlet />
        </motion.div>
      </div>
    </div>
  );
};

export default AuthLayout;
