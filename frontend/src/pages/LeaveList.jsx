import React, { useEffect, useState, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useForm } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Calendar, 
  Plus, 
  Check, 
  X, 
  Loader2, 
  AlertTriangle,
  User,
  MessageSquare,
  History,
  FileText
} from 'lucide-react';
import { leaveService } from '../services/leave.service.js';
import { setLeaves, setLoading, setError } from '../redux/slices/leaveSlice.js';
import { useToast } from '../context/ToastContext.jsx';

export const LeaveList = () => {
  const dispatch = useDispatch();
  const { addToast } = useToast();

  const { leaves, isLoading } = useSelector((state) => state.leaves);
  const { user } = useSelector((state) => state.auth);

  // Queries / Filter State
  const [statusFilter, setStatusFilter] = useState('');

  // Modals / Warning dialogue States
  const [activeRequest, setActiveRequest] = useState(null);
  const [adminComments, setAdminComments] = useState('');
  const [checkingConflicts, setCheckingConflicts] = useState(false);
  const [conflictsList, setConflictsList] = useState([]);
  const [warningOpen, setWarningOpen] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const fetchLeaves = useCallback(async () => {
    dispatch(setLoading(true));
    try {
      const response = await leaveService.getLeaves({ status: statusFilter });
      dispatch(setLeaves(response.data));
    } catch (err) {
      dispatch(setError(err.response?.data?.message || 'Failed to fetch leaves'));
      addToast('Error loading leaves list', 'error');
    }
  }, [dispatch, statusFilter, addToast]);

  useEffect(() => {
    fetchLeaves();
  }, [fetchLeaves]);

  // Apply Leave form submit
  const onSubmit = async (data) => {
    try {
      await leaveService.applyLeave(data);
      addToast('Leave request submitted successfully', 'success');
      reset();
      fetchLeaves();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to submit leave request', 'error');
    }
  };

  // Pre-approve conflict check triggers
  const handleApproveTrigger = async (reqRecord) => {
    setActiveRequest(reqRecord);
    setCheckingConflicts(true);
    try {
      const response = await leaveService.checkConflicts(
        reqRecord.teacher._id,
        reqRecord.startDate,
        reqRecord.endDate
      );
      
      if (response.data.conflicts && response.data.conflicts.length > 0) {
        setConflictsList(response.data.conflicts);
        setWarningOpen(true);
      } else {
        // No conflicts, execute approval directly
        executeStatusUpdate(reqRecord._id, 'Approved');
      }
    } catch (err) {
      addToast('Error verifying schedule conflicts', 'error');
    } finally {
      setCheckingConflicts(false);
    }
  };

  // Execute actual approval/rejection patch
  const executeStatusUpdate = async (id, status) => {
    try {
      await leaveService.updateLeaveStatus(id, status, adminComments);
      addToast(`Leave request ${status.toLowerCase()} successfully`, 'success');
      setWarningOpen(false);
      setActiveRequest(null);
      setAdminComments('');
      setConflictsList([]);
      fetchLeaves();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to update leave request', 'error');
    }
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const isTeacher = user?.role === 'Teacher';

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header Info */}
      <div className="space-y-1">
        <h1 className="text-xl font-bold text-slate-900 leading-none">
          {isTeacher ? 'My Leaves & Time Off' : 'Leave Request Approvals'}
        </h1>
        <p className="text-xs text-slate-500 font-medium">
          {isTeacher 
            ? 'Request leave days and track review comments' 
            : 'Approve or reject leave requests and review active duty conflict warnings'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT COLUMN: Apply Leave Form (Teachers only) */}
        {isTeacher && (
          <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm h-fit space-y-4">
            <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2">
              <Plus className="h-4 w-4 text-primary-500" /> Apply for Leave
            </h2>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Start Date</label>
                <input
                  type="date"
                  {...register('startDate', { required: 'Start date is required' })}
                  className={`block w-full px-3 py-2 bg-slate-50 border rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                    errors.startDate ? 'border-red-500/50' : 'border-slate-200'
                  }`}
                />
                {errors.startDate && <p className="mt-1 text-[10px] text-red-500">{errors.startDate.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">End Date</label>
                <input
                  type="date"
                  {...register('endDate', { required: 'End date is required' })}
                  className={`block w-full px-3 py-2 bg-slate-50 border rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                    errors.endDate ? 'border-red-500/50' : 'border-slate-200'
                  }`}
                />
                {errors.endDate && <p className="mt-1 text-[10px] text-red-500">{errors.endDate.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Reason for Leave</label>
                <textarea
                  rows={3}
                  {...register('reason', { required: 'Reason is required' })}
                  placeholder="Provide details..."
                  className={`block w-full px-3 py-2 bg-slate-50 border rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                    errors.reason ? 'border-red-500/50' : 'border-slate-200'
                  }`}
                />
                {errors.reason && <p className="mt-1 text-[10px] text-red-500">{errors.reason.message}</p>}
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-primary-600/10"
              >
                Submit Request
              </button>
            </form>
          </div>
        )}

        {/* RIGHT COLUMN: Table history (Takes full width if Admin) */}
        <div className={`bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-4 ${
          isTeacher ? 'lg:col-span-2' : 'lg:col-span-3'
        }`}>
          {/* Header & Filter */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
              <History className="h-4 w-4 text-slate-500" />
              {isTeacher ? 'Leave History' : 'Leave Requests Queue'}
            </h2>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 border border-slate-200 bg-slate-50 rounded-xl text-[10px] font-bold text-slate-600 focus:outline-none"
            >
              <option value="">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          {/* List Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-400 text-[10px] font-extrabold uppercase tracking-wider select-none">
                  {!isTeacher && <th className="px-4 py-3">Teacher</th>}
                  <th className="px-4 py-3">Leave Dates</th>
                  <th className="px-4 py-3">Reason</th>
                  <th className="px-4 py-3 text-center">Status</th>
                  <th className="px-4 py-3">Admin Notes</th>
                  {!isTeacher && <th className="px-4 py-3 text-right pr-6">Action Details</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs font-semibold text-slate-700">
                {isLoading ? (
                  Array.from({ length: 3 }).map((_, idx) => (
                    <tr key={idx} className="animate-pulse">
                      {!isTeacher && <td className="px-4 py-3.5"><div className="h-4 w-24 bg-slate-100 rounded" /></td>}
                      <td className="px-4 py-3.5"><div className="h-4 w-32 bg-slate-100 rounded" /></td>
                      <td className="px-4 py-3.5"><div className="h-4 w-40 bg-slate-100 rounded" /></td>
                      <td className="px-4 py-3.5"><div className="h-5 w-16 bg-slate-100 rounded-full mx-auto" /></td>
                      <td className="px-4 py-3.5"><div className="h-4 w-28 bg-slate-100 rounded" /></td>
                      {!isTeacher && <td className="px-4 py-3.5"><div className="h-6 w-20 bg-slate-100 rounded-lg ml-auto" /></td>}
                    </tr>
                  ))
                ) : (
                  leaves.map((leave) => (
                    <tr key={leave._id} className="hover:bg-slate-50 transition-colors">
                      {!isTeacher && (
                        <td className="px-4 py-3.5">
                          <div className="flex flex-col gap-0.5">
                            <span className="font-bold text-slate-900">{leave.teacher?.name}</span>
                            <span className="text-[9px] text-slate-400 font-bold uppercase">ID: {leave.teacher?.employeeId}</span>
                          </div>
                        </td>
                      )}
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1.5 text-slate-900 font-bold">
                          <span>{formatDate(leave.startDate)}</span>
                          <span className="text-slate-400 font-normal">to</span>
                          <span>{formatDate(leave.endDate)}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 max-w-[200px] truncate" title={leave.reason}>
                        {leave.reason}
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          leave.status === 'Approved'
                            ? 'bg-green-50 border-green-200 text-green-700'
                            : leave.status === 'Rejected'
                            ? 'bg-red-50 border-red-200 text-red-700'
                            : 'bg-amber-50 border-amber-200 text-amber-700'
                        }`}>
                          {leave.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-slate-400 font-medium italic">
                        {leave.adminComments || '—'}
                      </td>
                      {!isTeacher && (
                        <td className="px-4 py-3.5 text-right pr-6">
                          {leave.status === 'Pending' ? (
                            <div className="flex items-center justify-end gap-1.5">
                              {/* Simple Comments entry */}
                              <input
                                type="text"
                                placeholder="Add comments..."
                                onChange={(e) => setAdminComments(e.target.value)}
                                className="px-2 py-1 border border-slate-200 rounded-lg text-[10px] focus:outline-none w-28 bg-slate-50 font-medium"
                              />
                              <button
                                disabled={checkingConflicts}
                                onClick={() => handleApproveTrigger(leave)}
                                className="p-1.5 bg-green-50 border border-green-200 text-green-700 rounded-lg hover:bg-green-100 transition-colors shadow-sm"
                                title="Approve"
                              >
                                <Check className="h-3.5 w-3.5" />
                              </button>
                              <button
                                onClick={() => executeStatusUpdate(leave._id, 'Rejected')}
                                className="p-1.5 bg-red-50 border border-red-200 text-red-700 rounded-lg hover:bg-red-100 transition-colors shadow-sm"
                                title="Reject"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ) : (
                            <span className="text-[10px] text-slate-400 font-bold uppercase">Processed</span>
                          )}
                        </td>
                      )}
                    </tr>
                  ))
                )}
                {leaves.length === 0 && !isLoading && (
                  <tr>
                    <td colSpan={isTeacher ? 5 : 6} className="px-4 py-12 text-center text-slate-400 italic">
                      No leave requests recorded.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Conflicts warning Dialogue Modal */}
      <AnimatePresence>
        {warningOpen && activeRequest && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setWarningOpen(false)}
              className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm"
            />
            
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-2xl z-10 relative overflow-hidden space-y-4"
            >
              <div className="flex gap-3 items-center border-b border-slate-100 pb-3 text-amber-600">
                <div className="h-8 w-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100">
                  <AlertTriangle className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">
                  Schedule Conflict Detected
                </h3>
              </div>

              <div className="text-xs text-slate-600 leading-relaxed space-y-2">
                <p>
                  <strong>{activeRequest.teacher?.name}</strong> is currently assigned to invigilate on the following slots during the requested leave range:
                </p>
                <div className="max-h-32 overflow-y-auto border border-amber-100 bg-amber-50/20 p-2.5 rounded-xl space-y-2 font-semibold">
                  {conflictsList.map((c, cIdx) => (
                    <div key={cIdx} className="text-[10px] text-amber-800">
                      📅 {formatDate(c.date)} ({c.session}) — Room {c.roomNumber} for <strong>{c.examName}</strong>
                    </div>
                  ))}
                </div>
                <p className="text-[10px] text-slate-400">
                  * Approving this leave means these assignments will need to be reallocated. The scheduling engine will automatically skip this teacher in future allocations.
                </p>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setWarningOpen(false)}
                  className="px-4 py-2 border border-slate-200 bg-white rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => executeStatusUpdate(activeRequest._id, 'Approved')}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-amber-600/10"
                >
                  Confirm Approval
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LeaveList;
