import React, { useEffect, useState, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  Plus, 
  Upload, 
  Calendar, 
  Home, 
  Landmark, 
  User, 
  X, 
  Loader2, 
  ChevronLeft, 
  ChevronRight, 
  Edit, 
  Trash, 
  FileText,
  AlertCircle,
  Clock,
  ChevronUp,
  ChevronDown
} from 'lucide-react';
import { examService } from '../services/exam.service.js';
import { teacherService } from '../services/teacher.service.js'; // getDepartments
import { roomService } from '../services/room.service.js'; // getRooms
import { setExams, setLoading, setError } from '../redux/slices/examSlice.js';
import { useToast } from '../context/ToastContext.jsx';
import ExamFormModal from '../components/ExamFormModal.jsx';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal.jsx';

export const ExamList = () => {
  const dispatch = useDispatch();
  const { addToast } = useToast();

  const { exams, totalCount, totalPages, currentPage, limit, isLoading } = useSelector((state) => state.exams);
  const { user } = useSelector((state) => state.auth);

  // Filter Queries state
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [room, setRoom] = useState('');
  const [session, setSession] = useState('');
  const [status, setStatus] = useState('');
  const [date, setDate] = useState('');
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState('asc');
  
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Metadata arrays
  const [departments, setDepartments] = useState([]);
  const [rooms, setRooms] = useState([]);

  // Modal open states
  const [formOpen, setFormOpen] = useState(false);
  const [activeExam, setActiveExam] = useState(null);
  
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  // CSV Import State
  const [csvOpen, setCsvOpen] = useState(false);
  const [csvFile, setCsvFile] = useState(null);
  const [csvUploading, setCsvUploading] = useState(false);
  const [csvReport, setCsvReport] = useState(null);

  const fetchExams = useCallback(async () => {
    dispatch(setLoading(true));
    try {
      const response = await examService.getExams({
        page,
        limit: pageSize,
        search,
        department,
        room,
        session,
        status,
        date,
        sortBy,
        sortOrder
      });
      dispatch(setExams(response.data));
    } catch (err) {
      dispatch(setError(err.response?.data?.message || 'Failed to fetch exams'));
      addToast('Error loading exam schedules', 'error');
    }
  }, [dispatch, page, pageSize, search, department, room, session, status, date, sortBy, sortOrder, addToast]);

  useEffect(() => {
    fetchExams();
  }, [fetchExams]);

  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const [deptRes, roomRes] = await Promise.all([
          teacherService.getDepartments(),
          roomService.getRooms({ limit: 100 })
        ]);
        setDepartments(deptRes.data.departments);
        setRooms(roomRes.data.rooms);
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

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
    setPage(1);
  };

  const handleDeleteTrigger = (id) => {
    setDeleteId(id);
    setDeleteOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      await examService.deleteExam(deleteId);
      addToast('Exam schedule deleted successfully', 'success');
      fetchExams();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to delete exam', 'error');
    }
  };

  // CSV timetable select
  const handleCsvSelect = (e) => {
    if (e.target.files && e.target.files[0]) {
      setCsvFile(e.target.files[0]);
    }
  };

  // CSV timetable process upload
  const handleCsvUpload = async () => {
    if (!csvFile) return;
    setCsvUploading(true);
    setCsvReport(null);
    try {
      const response = await examService.importExams(csvFile);
      setCsvReport(response.data);
      addToast('CSV timetable processed successfully!', 'success');
      fetchExams();
    } catch (err) {
      addToast(err.response?.data?.message || 'Timetable CSV upload failed', 'error');
    } finally {
      setCsvUploading(false);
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
    <div className="space-y-6">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-xl font-bold text-slate-900 leading-none">Exam Timetable Schedules</h1>
          <p className="text-xs text-slate-500 font-medium">Schedule exam papers, manage halls, and verify invigilator allocations</p>
        </div>

        {isEditor && (
          <div className="flex gap-3">
            <button
              onClick={() => { setCsvOpen(true); setCsvFile(null); setCsvReport(null); }}
              className="px-4 py-2 border border-slate-200 bg-white rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors flex items-center gap-1.5 shadow-sm"
            >
              <Upload className="h-4 w-4" /> Upload Timetable (CSV)
            </button>
            <button
              onClick={() => { setActiveExam(null); setFormOpen(true); }}
              className="px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 shadow-lg shadow-primary-600/15"
            >
              <Plus className="h-4 w-4" /> Schedule Exam
            </button>
          </div>
        )}
      </div>

      {/* Query Search Panel */}
      <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-sm flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
            <Search className="h-4 w-4" />
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by Exam Name..."
            className="block w-full pl-9 pr-4 py-2 border border-slate-200 bg-slate-50 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all placeholder-slate-400 text-slate-800 font-medium"
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 flex-shrink-0">
          <input
            type="date"
            value={date}
            onChange={(e) => { setDate(e.target.value); setPage(1); }}
            className="px-3 py-2 border border-slate-200 bg-slate-50 rounded-xl text-[11px] font-semibold text-slate-600 focus:outline-none"
          />

          <select
            value={department}
            onChange={(e) => { setDepartment(e.target.value); setPage(1); }}
            className="px-3 py-2 border border-slate-200 bg-slate-50 rounded-xl text-[11px] font-semibold text-slate-600 focus:outline-none"
          >
            <option value="">Departments</option>
            {departments.map(d => (
              <option key={d._id} value={d._id}>{d.code}</option>
            ))}
          </select>

          <select
            value={room}
            onChange={(e) => { setRoom(e.target.value); setPage(1); }}
            className="px-3 py-2 border border-slate-200 bg-slate-50 rounded-xl text-[11px] font-semibold text-slate-600 focus:outline-none"
          >
            <option value="">Exam Halls</option>
            {rooms.map(r => (
              <option key={r._id} value={r._id}>{r.roomNumber}</option>
            ))}
          </select>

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
            value={status}
            onChange={(e) => { setStatus(e.target.value); setPage(1); }}
            className="px-3 py-2 border border-slate-200 bg-slate-50 rounded-xl text-[11px] font-semibold text-slate-600 focus:outline-none"
          >
            <option value="">Status</option>
            <option value="Scheduled">Scheduled</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        {(search || date || department || room || session || status) && (
          <button
            onClick={() => {
              setSearch('');
              setDate('');
              setDepartment('');
              setRoom('');
              setSession('');
              setStatus('');
              setPage(1);
            }}
            className="p-2 text-slate-400 hover:text-slate-600 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 transition-colors flex items-center justify-center flex-shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Responsive Table Listing */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-400 text-[10px] font-extrabold uppercase tracking-wider select-none">
                <th className="px-6 py-4">Subject</th>
                <th className="px-6 py-4">Exam Details</th>
                <th className="px-6 py-4 cursor-pointer hover:text-slate-600 transition-colors" onClick={() => handleSort('date')}>
                  <div className="flex items-center gap-1.5">
                    Schedule Date
                    {sortBy === 'date' && (sortOrder === 'asc' ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />)}
                  </div>
                </th>
                <th className="px-6 py-4 text-center">Session</th>
                <th className="px-6 py-4 text-center">Room / Venue</th>
                <th className="px-6 py-4 text-center cursor-pointer hover:text-slate-600 transition-colors" onClick={() => handleSort('numberOfStudents')}>
                  <div className="flex items-center justify-center gap-1.5">
                    Students Size
                    {sortBy === 'numberOfStudents' && (sortOrder === 'asc' ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />)}
                  </div>
                </th>
                <th className="px-6 py-4 text-center">Invigilators Req.</th>
                <th className="px-6 py-4 text-center">Status</th>
                {isEditor && <th className="px-6 py-4 text-right pr-8">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs font-semibold text-slate-700">
              {isLoading ? (
                Array.from({ length: pageSize }).map((_, idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td className="px-6 py-4.5"><div className="h-4 w-14 bg-slate-100 rounded" /></td>
                    <td className="px-6 py-4.5"><div className="h-4 w-40 bg-slate-100 rounded" /></td>
                    <td className="px-6 py-4.5"><div className="h-4 w-20 bg-slate-100 rounded" /></td>
                    <td className="px-6 py-4.5"><div className="h-4 w-12 bg-slate-100 rounded mx-auto" /></td>
                    <td className="px-6 py-4.5"><div className="h-4 w-14 bg-slate-100 rounded mx-auto" /></td>
                    <td className="px-6 py-4.5"><div className="h-4 w-8 bg-slate-100 rounded mx-auto" /></td>
                    <td className="px-6 py-4.5"><div className="h-4 w-6 bg-slate-100 rounded mx-auto" /></td>
                    <td className="px-6 py-4.5"><div className="h-6 w-16 bg-slate-100 rounded-full mx-auto" /></td>
                    {isEditor && <td className="px-6 py-4.5"><div className="h-4 w-16 bg-slate-100 rounded ml-auto" /></td>}
                  </tr>
                ))
              ) : (
                exams.map((exam) => (
                  <tr key={exam._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4.5">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-bold text-primary-600 text-[10px] uppercase bg-primary-50 border border-primary-100 px-2 py-0.5 rounded w-fit">
                          {exam.subject?.code || 'N/A'}
                        </span>
                        <span className="text-[10px] text-slate-400 font-medium truncate max-w-[120px]">{exam.subject?.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4.5">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-bold text-slate-900">{exam.name}</span>
                        <span className="text-[10px] text-slate-400 font-medium capitalize">
                          Dept: {exam.department?.code} • Sem {exam.semester}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4.5">
                      <div className="flex flex-col gap-0.5">
                        <span>{formatDate(exam.date)}</span>
                        <span className="text-[10px] text-slate-400 font-medium flex items-center gap-1">
                          <Clock className="h-3 w-3" /> {exam.startTime} - {exam.endTime}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4.5 text-center">
                      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                        exam.session === 'Morning' 
                          ? 'bg-amber-50 border-amber-200 text-amber-700' 
                          : 'bg-indigo-50 border-indigo-200 text-indigo-700'
                      }`}>
                        {exam.session}
                      </span>
                    </td>
                    <td className="px-6 py-4.5 text-center font-bold text-slate-900">{exam.room?.roomNumber || 'N/A'}</td>
                    <td className="px-6 py-4.5 text-center font-bold text-slate-700">{exam.numberOfStudents} students</td>
                    <td className="px-6 py-4.5 text-center">
                      <span className={`inline-flex items-center justify-center h-6 w-6 rounded-full font-extrabold text-[11px] border ${
                        exam.requiresTwoInvigilators
                          ? 'bg-amber-50 border-amber-300 text-amber-700'
                          : 'bg-slate-50 border-slate-200 text-slate-600'
                      }`} title={exam.requiresTwoInvigilators ? 'Requires 2 invigilators' : 'Requires 1 invigilator'}>
                        {exam.requiresTwoInvigilators ? '2' : '1'}
                      </span>
                    </td>
                    <td className="px-6 py-4.5 text-center">
                      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                        exam.status === 'Scheduled'
                          ? 'bg-green-50 border-green-200 text-green-700'
                          : exam.status === 'Completed'
                          ? 'bg-slate-100 border-slate-200 text-slate-500'
                          : 'bg-red-50 border-red-200 text-red-700'
                      }`}>
                        {exam.status}
                      </span>
                    </td>
                    {isEditor && (
                      <td className="px-6 py-4.5 text-right pr-8 space-x-1.5">
                        <button
                          onClick={() => { setActiveExam(exam); setFormOpen(true); }}
                          className="p-1.5 border border-slate-200 bg-white rounded-lg text-slate-500 hover:text-primary-600 hover:border-primary-200 transition-all shadow-sm"
                          title="Edit Schedule"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteTrigger(exam._id)}
                          className="p-1.5 border border-slate-200 bg-white rounded-lg text-slate-400 hover:text-red-600 hover:border-red-200 transition-all shadow-sm"
                          title="Delete Schedule"
                        >
                          <Trash className="h-4 w-4" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              )}
              {exams.length === 0 && !isLoading && (
                <tr>
                  <td colSpan={10} className="px-6 py-12 text-center text-slate-400 italic">
                    No scheduled exams found matching active filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Paginator footer controls */}
        <div className="bg-slate-50 border-t border-slate-200 px-6 py-4 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500">Total: {totalCount} exams</span>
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

      {/* CSV timetable upload overlay dialog */}
      <AnimatePresence>
        {csvOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !csvUploading && setCsvOpen(false)}
              className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white border border-slate-200 rounded-2xl max-w-xl w-full p-6 shadow-2xl z-10 relative flex flex-col max-h-[85vh]"
            >
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <Upload className="h-5 w-5 text-primary-500" />
                  Import Timetable Schedule
                </h3>
                <button
                  disabled={csvUploading}
                  onClick={() => setCsvOpen(false)}
                  className="text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Upload Input */}
              <div className="space-y-4 py-6 overflow-y-auto flex-1">
                <div className="border-2 border-dashed border-slate-200 rounded-2xl p-8 text-center bg-slate-50 space-y-3 hover:border-primary-300 transition-colors relative">
                  <input
                    type="file"
                    accept=".csv"
                    onChange={handleCsvSelect}
                    disabled={csvUploading}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  <div className="h-10 w-10 bg-primary-50 rounded-xl flex items-center justify-center text-primary-500 mx-auto border border-primary-200">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-800">
                      {csvFile ? csvFile.name : 'Select timetable CSV file to upload'}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-1">Accepts only standard .csv extensions up to 5MB</p>
                  </div>
                </div>

                {/* Processing Reports section */}
                {csvReport && (
                  <div className="space-y-3 border-t border-slate-100 pt-4">
                    <h4 className="text-xs font-bold text-slate-900">Processing Logs Report</h4>
                    <div className="grid grid-cols-3 gap-2 text-center text-xs font-bold">
                      <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-slate-700">
                        <p className="text-[10px] text-slate-400">Total Rows</p>
                        <p className="text-base mt-0.5">{csvReport.total}</p>
                      </div>
                      <div className="bg-green-50 p-2.5 rounded-lg border border-green-100 text-green-700">
                        <p className="text-[10px] text-green-400">Imported</p>
                        <p className="text-base mt-0.5">{csvReport.success}</p>
                      </div>
                      <div className="bg-red-50 p-2.5 rounded-lg border border-red-100 text-red-700">
                        <p className="text-[10px] text-red-400">Failed</p>
                        <p className="text-base mt-0.5">{csvReport.failed}</p>
                      </div>
                    </div>

                    {/* Failed list logs */}
                    {csvReport.records.filter(r => !r.success).length > 0 && (
                      <div className="space-y-1.5">
                        <p className="text-[10px] font-bold text-red-500 flex items-center gap-1">
                          <AlertCircle className="h-3.5 w-3.5" /> Failed row details:
                        </p>
                        <div className="max-h-40 overflow-y-auto border border-red-100 bg-red-50/20 rounded-xl p-2.5 space-y-1.5">
                          {csvReport.records.filter(r => !r.success).map((rec, rIdx) => (
                            <div key={rIdx} className="text-[10px] text-red-700 font-medium">
                              <span className="font-bold">Row {rec.rowNumber} (Name: {rec.examName}):</span>{' '}
                              {rec.errors.join(', ')}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="border-t border-slate-100 pt-3 flex justify-end gap-3">
                <button
                  disabled={csvUploading}
                  onClick={() => setCsvOpen(false)}
                  className="px-4 py-2 border border-slate-200 bg-white rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Close
                </button>
                <button
                  disabled={!csvFile || csvUploading}
                  onClick={handleCsvUpload}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 disabled:opacity-50"
                >
                  {csvUploading ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Parsing Timetable...</span>
                    </>
                  ) : (
                    <span>Process Timetable</span>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Confirmation & Form Modals */}
      <ConfirmDeleteModal
        isOpen={deleteOpen}
        onClose={() => { setDeleteOpen(false); setDeleteId(null); }}
        onConfirm={handleDeleteConfirm}
        title="Cancel/Delete Exam Schedule"
        message="Are you sure you want to delete this exam schedule? This immediately frees up the room and removes the invigilation duty requirements."
      />

      <ExamFormModal
        isOpen={formOpen}
        onClose={() => { setFormOpen(false); setActiveExam(null); }}
        activeExam={activeExam}
        onSuccess={fetchExams}
      />
    </div>
  );
};

export default ExamList;
