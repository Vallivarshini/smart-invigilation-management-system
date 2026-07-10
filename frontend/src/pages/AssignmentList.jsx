import React, { useEffect, useState, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  Calendar, 
  Sparkles, 
  X, 
  Loader2, 
  ChevronLeft, 
  ChevronRight, 
  AlertTriangle,
  User,
  Home,
  CheckCircle,
  Clock
} from 'lucide-react';
import { assignmentService } from '../services/assignment.service.js';
import { teacherService } from '../services/teacher.service.js'; // getTeachers
import { setAssignments, setLoading, setError, setWarnings } from '../redux/slices/assignmentSlice.js';
import { useToast } from '../context/ToastContext.jsx';

export const AssignmentList = () => {
  const dispatch = useDispatch();
  const { addToast } = useToast();

  const { assignments, totalCount, totalPages, currentPage, limit, warnings, isLoading } = useSelector((state) => state.assignments);
  const { user } = useSelector((state) => state.auth);

  // Queries state
  const [search, setSearch] = useState('');
  const [session, setSession] = useState('');
  const [date, setDate] = useState('');
  const [teacher, setTeacher] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Metadata
  const [teachers, setTeachers] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showWarnings, setShowWarnings] = useState(false);

  const fetchAssignments = useCallback(async () => {
    dispatch(setLoading(true));
    try {
      const response = await assignmentService.getAssignments({
        page,
        limit: pageSize,
        search,
        session,
        date,
        teacher
      });
      dispatch(setAssignments(response.data));
    } catch (err) {
      dispatch(setError(err.response?.data?.message || 'Failed to fetch assignments'));
      addToast('Error loading assignments list', 'error');
    }
  }, [dispatch, page, pageSize, search, session, date, teacher, addToast]);

  useEffect(() => {
    fetchAssignments();
  }, [fetchAssignments]);

  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const response = await teacherService.getTeachers({ limit: 100 });
        setTeachers(response.data.teachers);
      } catch (err) {
        console.error('Meta load failed:', err.message);
      }
    };
    fetchMetadata();
  }, []);

  const handlePageChange = (pageNum) => {
    if (pageNum >= 1 && pageNum <= totalPages) {
      setPage(pageNum);
    }
  };

  // Trigger Automatic Schedule Allocation Engine
  const handleGenerateSchedule = async () => {
    setIsGenerating(true);
    dispatch(setWarnings([]));
    setShowWarnings(false);

    try {
      const response = await assignmentService.generateSchedule();
      addToast(`Allocated ${response.data.successCount} duties successfully!`, 'success');
      
      if (response.data.warnings && response.data.warnings.length > 0) {
        dispatch(setWarnings(response.data.warnings));
        setShowWarnings(true);
        addToast(`Found ${response.data.warnings.length} scheduling conflicts / unassigned slots.`, 'warning');
      }
      
      fetchAssignments();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to trigger schedule generation', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const isEditor = user?.role === 'Admin' || user?.role === 'HOD';

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-xl font-bold text-slate-900 leading-none">Invigilation Duty Schedule</h1>
          <p className="text-xs text-slate-500 font-medium">View and automatically allocate invigilation duties based on workload and availability rules</p>
        </div>

        {isEditor && (
          <button
            disabled={isGenerating}
            onClick={handleGenerateSchedule}
            className="px-4 py-2 bg-primary-600 hover:bg-primary-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-lg shadow-primary-600/15"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Allocating...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" /> Generate Schedule
              </>
            )}
          </button>
        )}
      </div>

      {/* Warnings / Conflicts Banner (displayed immediately after generation) */}
      <AnimatePresence>
        {showWarnings && warnings.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-2"
          >
            <div className="flex justify-between items-center border-b border-amber-100 pb-2">
              <span className="text-xs font-bold text-amber-800 flex items-center gap-1.5">
                <AlertTriangle className="h-4 w-4 text-amber-600" />
                Timetable Allocation Warnings ({warnings.length})
              </span>
              <button
                onClick={() => setShowWarnings(false)}
                className="text-amber-500 hover:text-amber-700 p-0.5 rounded-full hover:bg-amber-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="max-h-32 overflow-y-auto space-y-1 text-[10px] text-amber-700 font-medium">
              {warnings.map((warn, wIdx) => (
                <div key={wIdx}>⚠️ {warn}</div>
              ))}
            </div>
            <p className="text-[10px] text-amber-600/80 italic font-semibold">
              * Note: Unassigned slots must be addressed by reviewing teacher leaves, availability states, or room capacity overrides.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Query Filters */}
      <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-sm flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
            <Search className="h-4 w-4" />
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by Teacher Name..."
            className="block w-full pl-9 pr-4 py-2 border border-slate-200 bg-slate-50 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all placeholder-slate-400 text-slate-800 font-medium"
          />
        </div>

        <div className="grid grid-cols-3 gap-2 flex-shrink-0">
          <input
            type="date"
            value={date}
            onChange={(e) => { setDate(e.target.value); setPage(1); }}
            className="px-3 py-2 border border-slate-200 bg-slate-50 rounded-xl text-[11px] font-semibold text-slate-600 focus:outline-none"
          />

          <select
            value={session}
            onChange={(e) => { setSession(e.target.value); setPage(1); }}
            className="px-3 py-2 border border-slate-200 bg-slate-50 rounded-xl text-[11px] font-semibold text-slate-600 focus:outline-none"
          >
            <option value="">Session</option>
            <option value="Morning">Morning</option>
            <option value="Afternoon">Afternoon</option>
          </select>

          <select
            value={teacher}
            onChange={(e) => { setTeacher(e.target.value); setPage(1); }}
            className="px-3 py-2 border border-slate-200 bg-slate-50 rounded-xl text-[11px] font-semibold text-slate-600 focus:outline-none"
          >
            <option value="">Teachers</option>
            {teachers.map(t => (
              <option key={t._id} value={t._id}>{t.name}</option>
            ))}
          </select>
        </div>

        {(search || date || session || teacher) && (
          <button
            onClick={() => {
              setSearch('');
              setDate('');
              setSession('');
              setTeacher('');
              setPage(1);
            }}
            className="p-2 text-slate-400 hover:text-slate-600 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 transition-colors flex items-center justify-center flex-shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Grid listing table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-400 text-[10px] font-extrabold uppercase tracking-wider select-none">
                <th className="px-6 py-4">Assigned Teacher</th>
                <th className="px-6 py-4">Examination</th>
                <th className="px-6 py-4">Exam Hall</th>
                <th className="px-6 py-4">Schedule Date</th>
                <th className="px-6 py-4 text-center">Session</th>
                <th className="px-6 py-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs font-semibold text-slate-700">
              {isLoading ? (
                Array.from({ length: pageSize }).map((_, idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td className="px-6 py-4.5"><div className="h-4 w-32 bg-slate-100 rounded" /></td>
                    <td className="px-6 py-4.5"><div className="h-4 w-40 bg-slate-100 rounded" /></td>
                    <td className="px-6 py-4.5"><div className="h-4 w-12 bg-slate-100 rounded" /></td>
                    <td className="px-6 py-4.5"><div className="h-4 w-20 bg-slate-100 rounded" /></td>
                    <td className="px-6 py-4.5"><div className="h-4 w-14 bg-slate-100 rounded mx-auto" /></td>
                    <td className="px-6 py-4.5"><div className="h-5 w-16 bg-slate-100 rounded-full mx-auto" /></td>
                  </tr>
                ))
              ) : (
                assignments.map((assign) => (
                  <tr key={assign._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4.5">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-bold text-slate-900">{assign.teacher?.name || 'N/A'}</span>
                        <span className="text-[10px] text-slate-400 font-medium uppercase">ID: {assign.teacher?.employeeId}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4.5">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-bold text-slate-900">{assign.exam?.name}</span>
                        <span className="text-[10px] text-slate-400 font-medium">Paper Code: {assign.exam?.subject?.code}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4.5">
                      <span className="font-bold text-slate-800 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded text-[10px]">
                        {assign.room?.roomNumber || 'N/A'}
                      </span>
                    </td>
                    <td className="px-6 py-4.5">
                      <div className="flex flex-col gap-0.5">
                        <span>{formatDate(assign.date)}</span>
                        <span className="text-[10px] text-slate-400 font-medium flex items-center gap-1">
                          <Clock className="h-3 w-3" /> {assign.exam?.startTime} - {assign.exam?.endTime}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4.5 text-center">
                      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                        assign.session === 'Morning' 
                          ? 'bg-amber-50 border-amber-200 text-amber-700' 
                          : 'bg-indigo-50 border-indigo-200 text-indigo-700'
                      }`}>
                        {assign.session}
                      </span>
                    </td>
                    <td className="px-6 py-4.5 text-center">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-green-50 border border-green-200 text-green-700">
                        <CheckCircle className="h-3 w-3 text-green-500" /> {assign.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
              {assignments.length === 0 && !isLoading && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400 italic">
                    No active assignments scheduled. Click "Generate Schedule" to compute allocations automatically.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Paginated footer */}
        <div className="bg-slate-50 border-t border-slate-200 px-6 py-4 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500">Total: {totalCount} assignments</span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => handlePageChange(page - 1)}
              disabled={page === 1}
              className="p-1.5 border border-slate-200 bg-white rounded-lg text-slate-500 hover:text-slate-800 disabled:opacity-40 transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-xs font-bold text-slate-700">Page {currentPage} of {totalPages || 1}</span>
            <button
              onClick={() => handlePageChange(page + 1)}
              disabled={page === totalPages || totalPages === 0}
              className="p-1.5 border border-slate-200 bg-white rounded-lg text-slate-500 hover:text-slate-800 disabled:opacity-40 transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssignmentList;
