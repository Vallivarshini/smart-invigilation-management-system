import React, { useEffect, useState, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  Plus, 
  Trash2, 
  Upload, 
  ChevronUp, 
  ChevronDown, 
  ChevronLeft, 
  ChevronRight, 
  Info, 
  Edit, 
  Trash, 
  Filter, 
  X,
  FileText,
  AlertCircle,
  Loader2,
  RefreshCw
} from 'lucide-react';
import { teacherService } from '../services/teacher.service.js';
import { setTeachers, setLoading, setError } from '../redux/slices/teacherSlice.js';
import { useToast } from '../context/ToastContext.jsx';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal.jsx';
import TeacherDetailModal from '../components/TeacherDetailModal.jsx';

export const TeacherList = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const { teachers, totalCount, totalPages, currentPage, limit, isLoading } = useSelector((state) => state.teachers);
  const { user } = useSelector((state) => state.auth);
  
  // Local state for search & queries
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [designation, setDesignation] = useState('');
  const [status, setStatus] = useState('');
  const [availabilityStatus, setAvailabilityStatus] = useState('');
  
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Metadata arrays
  const [departments, setDepartments] = useState([]);
  const [designations, setDesignations] = useState([]);

  // Modal open states
  const [detailOpen, setDetailOpen] = useState(false);
  const [activeTeacher, setActiveTeacher] = useState(null);
  
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);

  // CSV Import State
  const [csvOpen, setCsvOpen] = useState(false);
  const [csvFile, setCsvFile] = useState(null);
  const [csvUploading, setCsvUploading] = useState(false);
  const [csvReport, setCsvReport] = useState(null);

  // Fetch teachers list
  const fetchTeachers = useCallback(async () => {
    dispatch(setLoading(true));
    try {
      const response = await teacherService.getTeachers({
        page,
        limit: pageSize,
        search,
        department,
        designation,
        status,
        availabilityStatus,
        sortBy,
        sortOrder
      });
      dispatch(setTeachers(response.data));
    } catch (err) {
      dispatch(setError(err.response?.data?.message || 'Failed to fetch teachers'));
      addToast('Error fetching teachers list', 'error');
    }
  }, [dispatch, page, pageSize, search, department, designation, status, availabilityStatus, sortBy, sortOrder, addToast]);

  // Load list and metadata on mount
  useEffect(() => {
    fetchTeachers();
  }, [fetchTeachers]);

  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const deptRes = await teacherService.getDepartments();
        setDepartments(deptRes.data.departments);
        
        // Extract unique designations from existing records or fetch defaults
        const defaultDesignations = ['Assistant Professor', 'Associate Professor', 'Professor', 'Lecturer'];
        setDesignations(defaultDesignations);
      } catch (err) {
        console.error('Meta fetch failed:', err.message);
      }
    };
    fetchMetadata();
  }, []);

  // Handle pagination pages
  const handlePageChange = (pageNum) => {
    if (pageNum >= 1 && pageNum <= totalPages) {
      setPage(pageNum);
    }
  };

  // Handle column sorting click
  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
    setPage(1); // reset to first page
  };

  // Row selection checkbox toggles
  const handleSelectRow = (id) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(selectedId => selectedId !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleSelectAll = () => {
    if (selectedIds.length === teachers.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(teachers.map(t => t._id));
    }
  };

  // Soft Delete triggers
  const handleDeleteConfirm = async () => {
    try {
      await teacherService.deleteTeacher(deleteTargetId);
      addToast('Teacher record deleted successfully (soft-delete)', 'success');
      fetchTeachers();
    } catch (err) {
      addToast(err.response?.data?.message || 'Delete operation failed', 'error');
    }
  };

  // Bulk Delete triggers
  const handleBulkDeleteConfirm = async () => {
    try {
      const response = await teacherService.bulkDeleteTeachers(selectedIds);
      addToast(`Successfully deleted ${response.data.deletedCount} teachers`, 'success');
      setSelectedIds([]);
      fetchTeachers();
    } catch (err) {
      addToast(err.response?.data?.message || 'Bulk delete failed', 'error');
    }
  };

  // CSV file select handler
  const handleCsvSelect = (e) => {
    if (e.target.files && e.target.files[0]) {
      setCsvFile(e.target.files[0]);
    }
  };

  // Execute CSV Upload
  const handleCsvUpload = async () => {
    if (!csvFile) return;
    setCsvUploading(true);
    setCsvReport(null);
    try {
      const response = await teacherService.importTeachers(csvFile);
      setCsvReport(response.data);
      addToast('CSV file processed successfully!', 'success');
      fetchTeachers();
    } catch (err) {
      addToast(err.response?.data?.message || 'CSV upload failed', 'error');
    } finally {
      setCsvUploading(false);
    }
  };

  const isEditor = user?.role === 'Admin' || user?.role === 'HOD';

  return (
    <div className="space-y-6">
      {/* Header controls */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-xl font-bold text-slate-900 leading-none">Teacher Directory</h1>
          <p className="text-xs text-slate-500 font-medium">Manage teacher profiles, workloads, and leave schedules</p>
        </div>

        {isEditor && (
          <div className="flex gap-3">
            <button
              onClick={() => {
                setCsvOpen(true);
                setCsvFile(null);
                setCsvReport(null);
              }}
              className="px-4 py-2 border border-slate-200 bg-white rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors flex items-center gap-1.5 shadow-sm"
            >
              <Upload className="h-4 w-4" /> Import CSV
            </button>
            <Link
              to="/teachers/add"
              className="px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 shadow-lg shadow-primary-600/15"
            >
              <Plus className="h-4 w-4" /> Add Teacher
            </Link>
          </div>
        )}
      </div>

      {/* Query Filter and Search Controls */}
      <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-sm flex flex-col md:flex-row gap-3">
        {/* Search Input */}
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
            <Search className="h-4 w-4" />
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by Employee ID, Name, or Email..."
            className="block w-full pl-9 pr-4 py-2 border border-slate-200 bg-slate-50 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all placeholder-slate-400 text-slate-800 font-medium"
          />
        </div>

        {/* Dropdown filters grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 flex-shrink-0">
          <select
            value={department}
            onChange={(e) => { setDepartment(e.target.value); setPage(1); }}
            className="px-3 py-2 border border-slate-200 bg-slate-50 rounded-xl text-[11px] font-semibold text-slate-600 focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="">All Departments</option>
            {departments.map(d => (
              <option key={d._id} value={d._id}>{d.code}</option>
            ))}
          </select>

          <select
            value={designation}
            onChange={(e) => { setDesignation(e.target.value); setPage(1); }}
            className="px-3 py-2 border border-slate-200 bg-slate-50 rounded-xl text-[11px] font-semibold text-slate-600 focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="">All Designations</option>
            {designations.map(d => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>

          <select
            value={availabilityStatus}
            onChange={(e) => { setAvailabilityStatus(e.target.value); setPage(1); }}
            className="px-3 py-2 border border-slate-200 bg-slate-50 rounded-xl text-[11px] font-semibold text-slate-600 focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="">Availability</option>
            <option value="Available">Available</option>
            <option value="Unavailable">Unavailable</option>
          </select>

          <select
            value={status}
            onChange={(e) => { setStatus(e.target.value); setPage(1); }}
            className="px-3 py-2 border border-slate-200 bg-slate-50 rounded-xl text-[11px] font-semibold text-slate-600 focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="">Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        {/* Clear Filters */}
        {(search || department || designation || availabilityStatus || status) && (
          <button
            onClick={() => {
              setSearch('');
              setDepartment('');
              setDesignation('');
              setStatus('');
              setAvailabilityStatus('');
              setPage(1);
            }}
            className="p-2 text-slate-400 hover:text-slate-600 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 transition-colors flex items-center justify-center flex-shrink-0"
            title="Clear all filters"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Bulk action buttons */}
      {selectedIds.length > 0 && isEditor && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 bg-red-50 border border-red-100 p-3.5 rounded-2xl"
        >
          <span className="text-xs font-semibold text-red-700">{selectedIds.length} teachers selected</span>
          <button
            onClick={() => setBulkDeleteOpen(true)}
            className="px-3.5 py-1.5 bg-red-600 hover:bg-red-500 text-white rounded-xl text-[11px] font-bold transition-colors flex items-center gap-1 shadow-md shadow-red-600/10"
          >
            <Trash2 className="h-3.5 w-3.5" /> Delete Selected
          </button>
        </motion.div>
      )}

      {/* Data Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-400 text-[10px] font-extrabold uppercase tracking-wider select-none">
                {isEditor && (
                  <th className="px-6 py-4 w-12 text-center">
                    <input
                      type="checkbox"
                      checked={teachers.length > 0 && selectedIds.length === teachers.length}
                      onChange={handleSelectAll}
                      className="h-4 w-4 text-primary-600 border-slate-300 rounded focus:ring-primary-500 bg-white"
                    />
                  </th>
                )}
                <th className="px-6 py-4 cursor-pointer hover:text-slate-600 transition-colors" onClick={() => handleSort('employeeId')}>
                  <div className="flex items-center gap-1.5">
                    Employee ID
                    {sortBy === 'employeeId' && (sortOrder === 'asc' ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />)}
                  </div>
                </th>
                <th className="px-6 py-4 cursor-pointer hover:text-slate-600 transition-colors" onClick={() => handleSort('name')}>
                  <div className="flex items-center gap-1.5">
                    Teacher Name
                    {sortBy === 'name' && (sortOrder === 'asc' ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />)}
                  </div>
                </th>
                <th className="px-6 py-4">Department</th>
                <th className="px-6 py-4">Designation</th>
                <th className="px-6 py-4 text-center cursor-pointer hover:text-slate-600 transition-colors" onClick={() => handleSort('experience')}>
                  <div className="flex items-center justify-center gap-1.5">
                    Exp (Yrs)
                    {sortBy === 'experience' && (sortOrder === 'asc' ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />)}
                  </div>
                </th>
                <th className="px-6 py-4 text-center cursor-pointer hover:text-slate-600 transition-colors" onClick={() => handleSort('maxDuties')}>
                  <div className="flex items-center justify-center gap-1.5">
                    Workload
                    {sortBy === 'maxDuties' && (sortOrder === 'asc' ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />)}
                  </div>
                </th>
                <th className="px-6 py-4 text-center">Availability</th>
                <th className="px-6 py-4 text-center">Status</th>
                <th className="px-6 py-4 text-right pr-8">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs font-semibold text-slate-700">
              {isLoading ? (
                // Skeleton Loader Rows
                Array.from({ length: pageSize }).map((_, idx) => (
                  <tr key={idx} className="animate-pulse">
                    {isEditor && <td className="px-6 py-4.5"><div className="h-4 w-4 bg-slate-100 rounded mx-auto" /></td>}
                    <td className="px-6 py-4.5"><div className="h-4 w-16 bg-slate-100 rounded" /></td>
                    <td className="px-6 py-4.5"><div className="h-4 w-32 bg-slate-100 rounded" /></td>
                    <td className="px-6 py-4.5"><div className="h-4 w-20 bg-slate-100 rounded" /></td>
                    <td className="px-6 py-4.5"><div className="h-4 w-28 bg-slate-100 rounded" /></td>
                    <td className="px-6 py-4.5"><div className="h-4 w-8 bg-slate-100 rounded mx-auto" /></td>
                    <td className="px-6 py-4.5"><div className="h-4 w-12 bg-slate-100 rounded mx-auto" /></td>
                    <td className="px-6 py-4.5"><div className="h-6 w-20 bg-slate-100 rounded-full mx-auto" /></td>
                    <td className="px-6 py-4.5"><div className="h-6 w-14 bg-slate-100 rounded-full mx-auto" /></td>
                    <td className="px-6 py-4.5"><div className="h-4 w-24 bg-slate-100 rounded ml-auto" /></td>
                  </tr>
                ))
              ) : (
                teachers.map((teacher) => (
                  <tr key={teacher._id} className="hover:bg-slate-50 transition-colors">
                    {isEditor && (
                      <td className="px-6 py-4.5 text-center">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(teacher._id)}
                          onChange={() => handleSelectRow(teacher._id)}
                          className="h-4 w-4 text-primary-600 border-slate-300 rounded focus:ring-primary-500 bg-white"
                        />
                      </td>
                    )}
                    <td className="px-6 py-4.5">
                      <span className="font-bold text-primary-600 bg-primary-50 border border-primary-100 px-2 py-0.5 rounded-full text-[10px]">
                        {teacher.employeeId}
                      </span>
                    </td>
                    <td className="px-6 py-4.5 font-bold text-slate-900">{teacher.name}</td>
                    <td className="px-6 py-4.5">{teacher.department?.name || 'N/A'}</td>
                    <td className="px-6 py-4.5">{teacher.designation}</td>
                    <td className="px-6 py-4.5 text-center">{teacher.experience}</td>
                    <td className="px-6 py-4.5 text-center">
                      <span className="font-bold text-slate-900">{teacher.currentDutyCount}</span>
                      <span className="text-[10px] text-slate-400 font-medium"> / {teacher.maxDuties}</span>
                    </td>
                    <td className="px-6 py-4.5 text-center">
                      <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                        teacher.availabilityStatus === 'Available'
                          ? 'bg-green-50 border-green-200 text-green-700'
                          : 'bg-red-50 border-red-200 text-red-700'
                      }`}>
                        <span className={`h-1 w-1 rounded-full ${teacher.availabilityStatus === 'Available' ? 'bg-green-500' : 'bg-red-500'}`}></span>
                        {teacher.availabilityStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4.5 text-center">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        teacher.status === 'Active' ? 'bg-slate-100 text-slate-700' : 'bg-slate-100 text-slate-400'
                      }`}>
                        {teacher.status}
                      </span>
                    </td>
                    <td className="px-6 py-4.5 text-right pr-8 space-x-1 flex justify-end gap-1.5">
                      <button
                        onClick={() => { setActiveTeacher(teacher); setDetailOpen(true); }}
                        className="p-1.5 border border-slate-200 bg-white rounded-lg text-slate-500 hover:text-slate-800 hover:border-slate-300 transition-all shadow-sm"
                        title="View details"
                      >
                        <Info className="h-4 w-4" />
                      </button>
                      {isEditor && (
                        <>
                          <button
                            onClick={() => navigate(`/teachers/edit/${teacher._id}`)}
                            className="p-1.5 border border-slate-200 bg-white rounded-lg text-slate-500 hover:text-primary-600 hover:border-primary-200 transition-all shadow-sm"
                            title="Edit profile"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => { setDeleteTargetId(teacher._id); setDeleteOpen(true); }}
                            className="p-1.5 border border-slate-200 bg-white rounded-lg text-slate-400 hover:text-red-600 hover:border-red-200 transition-all shadow-sm"
                            title="Soft delete"
                          >
                            <Trash className="h-4 w-4" />
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              )}
              {teachers.length === 0 && !isLoading && (
                <tr>
                  <td colSpan={10} className="px-6 py-12 text-center text-slate-400 italic">
                    No teacher records found matching the active query criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Table footer containing paginator */}
        <div className="bg-slate-50 border-t border-slate-200 px-6 py-4.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4 text-xs font-semibold text-slate-500">
            <span>Total: {totalCount} records</span>
            <div className="flex items-center gap-1.5">
              <span>Show</span>
              <select
                value={pageSize}
                onChange={(e) => { setPageSize(parseInt(e.target.value, 10)); setPage(1); }}
                className="px-2 py-1 border border-slate-200 rounded-lg bg-white focus:outline-none"
              >
                <option value="5">5</option>
                <option value="10">10</option>
                <option value="25">25</option>
                <option value="50">50</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              onClick={() => handlePageChange(page - 1)}
              disabled={page === 1}
              className="p-1.5 border border-slate-200 bg-white rounded-lg text-slate-500 hover:text-slate-800 disabled:opacity-40 transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-xs font-bold text-slate-700">
              Page {currentPage} of {totalPages || 1}
            </span>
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

      {/* CSV Import Overlay Dialog */}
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
                  Bulk CSV Import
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
                      {csvFile ? csvFile.name : 'Select CSV file to upload'}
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
                              <span className="font-bold">Row {rec.rowNumber} (ID: {rec.employeeId}):</span>{' '}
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
                  className="px-4 py-2 border border-slate-200 bg-white rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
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
                      <span>Parsing File...</span>
                    </>
                  ) : (
                    <span>Process File</span>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Confirmation & Detail Modals */}
      <ConfirmDeleteModal
        isOpen={deleteOpen}
        onClose={() => { setDeleteOpen(false); setDeleteTargetId(null); }}
        onConfirm={handleDeleteConfirm}
        title="Delete Teacher Profile"
        message="Are you sure you want to soft-delete this teacher? This removes them from active scheduling slots, but preserves their audit trail and profile data."
      />

      <ConfirmDeleteModal
        isOpen={bulkDeleteOpen}
        onClose={() => setBulkDeleteOpen(false)}
        onConfirm={handleBulkDeleteConfirm}
        title="Delete Selected Teachers"
        message={`Are you sure you want to soft-delete the ${selectedIds.length} selected teachers? This will immediately disable their profile records from active duty allocations.`}
      />

      <TeacherDetailModal
        isOpen={detailOpen}
        onClose={() => { setDetailOpen(false); setActiveTeacher(null); }}
        teacher={activeTeacher}
      />
    </div>
  );
};

export default TeacherList;
