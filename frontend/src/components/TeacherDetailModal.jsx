import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, User, Mail, Phone, Book, Briefcase, Calendar, ShieldCheck } from 'lucide-react';

export const TeacherDetailModal = ({ isOpen, onClose, teacher }) => {
  if (!isOpen || !teacher) return null;

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-end">
        {/* Backdrop Overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm"
        />

        {/* Panel Container (Slide Over) */}
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="bg-white border-l border-slate-200 h-full w-full max-w-lg shadow-2xl z-10 flex flex-col relative"
        >
          {/* Header */}
          <div className="p-6 border-b border-slate-200 flex justify-between items-center bg-slate-50">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-primary-600 bg-primary-50 border border-primary-200 px-2 py-0.5 rounded-full uppercase">
                {teacher.employeeId}
              </span>
              <h2 className="text-lg font-extrabold text-slate-900 tracking-tight">{teacher.name}</h2>
            </div>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 p-1.5 rounded-full hover:bg-slate-100 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Body Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Status and Allocation Overview */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl flex flex-col justify-between">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Duties Workload</span>
                <div className="flex items-baseline gap-1 mt-2">
                  <span className="text-2xl font-extrabold text-slate-900">{teacher.currentDutyCount}</span>
                  <span className="text-xs text-slate-400 font-medium">/ {teacher.maxDuties} Max</span>
                </div>
                {/* Workload Progress Bar */}
                <div className="w-full bg-slate-200 h-1.5 rounded-full mt-3 overflow-hidden">
                  <div 
                    className="bg-primary-500 h-1.5 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(100, (teacher.currentDutyCount / (teacher.maxDuties || 1)) * 100)}%` }}
                  ></div>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl flex flex-col justify-between">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Availability</span>
                <span className={`inline-flex w-fit items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full mt-2 border ${
                  teacher.availabilityStatus === 'Available'
                    ? 'bg-green-50 border-green-200 text-green-700'
                    : 'bg-red-50 border-red-200 text-red-700'
                }`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${teacher.availabilityStatus === 'Available' ? 'bg-green-500' : 'bg-red-500'}`}></span>
                  {teacher.availabilityStatus}
                </span>
                <span className="text-[10px] text-slate-400 mt-3 font-medium">Status: {teacher.status}</span>
              </div>
            </div>

            {/* General Info */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-1.5">Employment Profile</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 bg-slate-100 rounded-lg flex items-center justify-center text-slate-500">
                    <Briefcase className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-medium">Department</p>
                    <p className="text-xs font-bold text-slate-800">{teacher.department?.name || 'N/A'}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 bg-slate-100 rounded-lg flex items-center justify-center text-slate-500">
                    <User className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-medium">Designation</p>
                    <p className="text-xs font-bold text-slate-800">{teacher.designation || 'N/A'}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 bg-slate-100 rounded-lg flex items-center justify-center text-slate-500">
                    <ShieldCheck className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-medium">Experience</p>
                    <p className="text-xs font-bold text-slate-800">{teacher.experience} Years</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 bg-slate-100 rounded-lg flex items-center justify-center text-slate-500">
                    <Calendar className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-medium">Preferred Slot</p>
                    <p className="text-xs font-bold text-slate-800">{teacher.preferredTimeSlot}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Details */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-1.5">Contact Details</h3>
              
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-slate-400" />
                  <span className="text-xs font-semibold text-slate-700">{teacher.email}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-slate-400" />
                  <span className="text-xs font-semibold text-slate-700">{teacher.phone}</span>
                </div>
              </div>
            </div>

            {/* Mapped Subjects */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-1.5">Assigned Subjects</h3>
              {teacher.subjects && teacher.subjects.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {teacher.subjects.map((subj) => (
                    <span 
                      key={subj._id}
                      className="text-xs font-medium px-3 py-1 rounded-xl bg-slate-100 text-slate-700 border border-slate-200"
                    >
                      <span className="font-bold text-primary-600 mr-1.5">{subj.code}</span>
                      {subj.name}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic">No specific subjects mapped.</p>
              )}
            </div>

            {/* Leave Calendar Dates */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-1.5">Leave Schedule</h3>
              {teacher.leaveDates && teacher.leaveDates.length > 0 ? (
                <div className="grid grid-cols-2 gap-2">
                  {teacher.leaveDates.map((date, idx) => (
                    <span 
                      key={idx} 
                      className="text-xs font-medium px-2.5 py-1 rounded-lg bg-red-50 text-red-700 border border-red-100 flex items-center gap-1.5"
                    >
                      <Calendar className="h-3.5 w-3.5" />
                      {formatDate(date)}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic">No scheduled leave dates registered.</p>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default TeacherDetailModal;
