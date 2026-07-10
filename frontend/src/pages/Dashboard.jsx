import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Calendar, Users, Sparkles, Clock, AlertTriangle , Loader2 } from 'lucide-react';
import { assignmentService } from '../services/assignment.service.js';
import { useToast } from '../context/ToastContext.jsx';

export const Dashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const { addToast } = useToast();

  const [stats, setStats] = useState({
    totalAssignments: 0,
    todayDuties: 0,
    teacherWorkloads: []
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await assignmentService.getDashboardStats();
        setStats(response.data);
      } catch (err) {
        addToast('Failed to fetch dashboard statistics', 'error');
      } finally {
        setIsLoading(false);
      }
    };
    fetchStats();
  }, [addToast]);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100 } }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6 max-w-5xl mx-auto"
    >
      {/* Welcome Header */}
      <motion.div variants={itemVariants} className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <h1 className="text-xl font-bold text-slate-900 leading-none">
            Welcome back, {user?.name} <span className="animate-bounce inline-block">👋</span>
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            You are logged in as <span className="text-primary-600 font-semibold">{user?.role}</span>. Manage schedules and workloads from the control panel.
          </p>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-bold px-3 py-1.5 rounded-xl bg-slate-50 text-slate-600 border border-slate-200">
          <Clock className="h-4 w-4 text-slate-400" />
          <span>Session Connected</span>
        </div>
      </motion.div>

      {/* Metrics Grid */}
      <motion.div variants={containerVariants} className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {/* Metric 1 */}
        <motion.div variants={itemVariants} className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm hover:shadow-md transition-shadow flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Allocated Duties</p>
            <h3 className="text-xl font-black text-slate-900">{isLoading ? '...' : stats.totalAssignments} Duties</h3>
          </div>
          <div className="h-9 w-9 bg-primary-50 text-primary-600 rounded-xl flex items-center justify-center border border-primary-100">
            <Calendar className="h-4 w-4" />
          </div>
        </motion.div>

        {/* Metric 2 */}
        <motion.div variants={itemVariants} className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm hover:shadow-md transition-shadow flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Today's Exams Invigilation</p>
            <h3 className="text-xl font-black text-slate-900">{isLoading ? '...' : stats.todayDuties} Active</h3>
          </div>
          <div className="h-9 w-9 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center border border-amber-100">
            <Sparkles className="h-4 w-4" />
          </div>
        </motion.div>

        {/* Metric 3 */}
        <motion.div variants={itemVariants} className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm hover:shadow-md transition-shadow flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Active Staff Coverage</p>
            <h3 className="text-xl font-black text-slate-900">{isLoading ? '...' : stats.teacherWorkloads.length} Teachers</h3>
          </div>
          <div className="h-9 w-9 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center border border-emerald-100">
            <Users className="h-4 w-4" />
          </div>
        </motion.div>
      </motion.div>

      {/* Main Workspace Layout Split */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Side: Dynamic Workload Balances */}
        <motion.div variants={itemVariants} className="md:col-span-2 bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
            <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Invigilator Workload Balances</h2>
            <span className="text-[9px] font-bold text-slate-400 uppercase bg-slate-50 border border-slate-200 px-2 py-0.5 rounded">
              Goal: Workload Diff ≤ 1
            </span>
          </div>

          {isLoading ? (
            <div className="py-20 flex justify-center"><Loader2 className="h-6 w-6 animate-spin text-slate-400" /></div>
          ) : (
            <div className="space-y-4">
              {stats.teacherWorkloads.map(teacher => {
                const ratio = Math.min((teacher.currentDutyCount / (teacher.maxDuties || 1)) * 100, 100);
                const isOverload = teacher.currentDutyCount > teacher.maxDuties;

                return (
                  <div key={teacher._id} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-bold text-slate-800">
                      <div className="flex items-center gap-1.5">
                        <span className="text-slate-900">{teacher.name}</span>
                        <span className="text-[10px] text-slate-400 font-medium">({teacher.employeeId})</span>
                      </div>
                      <span className={isOverload ? 'text-red-600' : 'text-slate-500'}>
                        {teacher.currentDutyCount} / {teacher.maxDuties} Max
                      </span>
                    </div>

                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200/50">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${
                          isOverload 
                            ? 'bg-red-500' 
                            : ratio > 80 
                            ? 'bg-amber-500' 
                            : 'bg-primary-500'
                        }`}
                        style={{ width: `${ratio}%` }}
                      />
                    </div>
                  </div>
                );
              })}
              {stats.teacherWorkloads.length === 0 && (
                <p className="text-xs text-slate-400 text-center italic py-8">No teachers registered.</p>
              )}
            </div>
          )}
        </motion.div>

        {/* Right Side: Operational Constraints */}
        <motion.div variants={itemVariants} className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Engine Constraints</h2>
            </div>
            
            <ul className="space-y-2.5 text-xs font-semibold text-slate-600">
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full flex-shrink-0" />
                <span>One duty per teacher per session</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full flex-shrink-0" />
                <span>Zero allocations during leaves</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full flex-shrink-0" />
                <span>Respect availability states</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full flex-shrink-0" />
                <span>Equal distribution balance</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full flex-shrink-0" />
                <span>Dual invigilators for large rooms</span>
              </li>
            </ul>
          </div>

          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 space-y-1 mt-4">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-500" /> System Note
            </span>
            <p className="text-[10px] text-slate-500 font-medium leading-relaxed">
              Timetable and leaves update dynamically. Regenerating assignments will recalculate workloads deterministically.
            </p>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default Dashboard;
