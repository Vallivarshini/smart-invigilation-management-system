import React, { useEffect, useState, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useForm } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Plus, Edit, Trash, X, Loader2, Landmark } from 'lucide-react';
import { departmentService } from '../services/department.service.js';
import { setDepartments, setLoading, setError } from '../redux/slices/departmentSlice.js';
import { useToast } from '../context/ToastContext.jsx';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal.jsx';

export const DepartmentList = () => {
  const dispatch = useDispatch();
  const { addToast } = useToast();

  const { departments, isLoading } = useSelector((state) => state.departments);
  const { user } = useSelector((state) => state.auth);

  const [search, setSearch] = useState('');
  
  // Modals state
  const [modalOpen, setModalOpen] = useState(false);
  const [activeDept, setActiveDept] = useState(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm();

  const fetchDepartments = useCallback(async () => {
    dispatch(setLoading(true));
    try {
      const response = await departmentService.getDepartments({ search });
      dispatch(setDepartments(response.data.departments));
    } catch (err) {
      dispatch(setError(err.response?.data?.message || 'Failed to fetch departments'));
      addToast('Error loading departments list', 'error');
    }
  }, [dispatch, search, addToast]);

  useEffect(() => {
    fetchDepartments();
  }, [fetchDepartments]);

  // Open Add Modal
  const handleOpenAdd = () => {
    setActiveDept(null);
    reset({ name: '', code: '' });
    setModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (dept) => {
    setActiveDept(dept);
    reset({
      name: dept.name,
      code: dept.code
    });
    setModalOpen(true);
  };

  // Submit Modal
  const onSubmit = async (data) => {
    try {
      if (activeDept) {
        // Edit Mode
        await departmentService.updateDepartment(activeDept._id, data);
        addToast('Department updated successfully', 'success');
      } else {
        // Add Mode
        await departmentService.createDepartment(data);
        addToast('Department created successfully', 'success');
      }
      setModalOpen(false);
      fetchDepartments();
    } catch (err) {
      addToast(err.response?.data?.message || 'Form submission failed', 'error');
    }
  };

  // Delete handler
  const handleDeleteTrigger = (id) => {
    setDeleteId(id);
    setDeleteOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      await departmentService.deleteDepartment(deleteId);
      addToast('Department deleted successfully', 'success');
      fetchDepartments();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to delete department', 'error');
    }
  };

  const isEditor = user?.role === 'Admin' || user?.role === 'HOD';

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-xl font-bold text-slate-900 leading-none">Departments</h1>
          <p className="text-xs text-slate-500 font-medium">Manage university divisions and view teacher stats</p>
        </div>

        {isEditor && (
          <button
            onClick={handleOpenAdd}
            className="px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 shadow-lg shadow-primary-600/15"
          >
            <Plus className="h-4 w-4" /> Add Department
          </button>
        )}
      </div>

      {/* Query Search Panel */}
      <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-sm flex items-center gap-3">
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
            <Search className="h-4 w-4" />
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by code or department name..."
            className="block w-full pl-9 pr-4 py-2 border border-slate-200 bg-slate-50 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all placeholder-slate-400 text-slate-800 font-medium"
          />
        </div>
        {search && (
          <button
            onClick={() => setSearch('')}
            className="p-2 text-slate-400 hover:text-slate-600 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Grid listing */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-400 text-[10px] font-extrabold uppercase tracking-wider select-none">
                <th className="px-6 py-4">Dept Code</th>
                <th className="px-6 py-4">Department Name</th>
                <th className="px-6 py-4 text-center">Invigilators Staff</th>
                {isEditor && <th className="px-6 py-4 text-right pr-8">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs font-semibold text-slate-700">
              {isLoading ? (
                Array.from({ length: 3 }).map((_, idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td className="px-6 py-4.5"><div className="h-4 w-12 bg-slate-100 rounded" /></td>
                    <td className="px-6 py-4.5"><div className="h-4 w-40 bg-slate-100 rounded" /></td>
                    <td className="px-6 py-4.5"><div className="h-4 w-8 bg-slate-100 rounded mx-auto" /></td>
                    {isEditor && <td className="px-6 py-4.5"><div className="h-4 w-16 bg-slate-100 rounded ml-auto" /></td>}
                  </tr>
                ))
              ) : (
                departments.map((dept) => (
                  <tr key={dept._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4.5">
                      <span className="font-bold text-primary-600 bg-primary-50 border border-primary-100 px-2.5 py-1 rounded-lg text-[10px] uppercase">
                        {dept.code}
                      </span>
                    </td>
                    <td className="px-6 py-4.5 font-bold text-slate-900">{dept.name}</td>
                    <td className="px-6 py-4.5 text-center font-bold text-slate-500">{dept.teacherCount} Teachers</td>
                    {isEditor && (
                      <td className="px-6 py-4.5 text-right pr-8 space-x-1.5">
                        <button
                          onClick={() => handleOpenEdit(dept)}
                          className="p-1.5 border border-slate-200 bg-white rounded-lg text-slate-500 hover:text-primary-600 hover:border-primary-200 transition-all shadow-sm"
                          title="Edit"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteTrigger(dept._id)}
                          className="p-1.5 border border-slate-200 bg-white rounded-lg text-slate-400 hover:text-red-600 hover:border-red-200 transition-all shadow-sm"
                          title="Delete"
                        >
                          <Trash className="h-4 w-4" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              )}
              {departments.length === 0 && !isLoading && (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-slate-400 italic">
                    No departments registered.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit/Create Modal Overlay */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModalOpen(false)}
              className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm"
            />
            
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white border border-slate-200 rounded-2xl max-w-sm w-full p-6 shadow-2xl z-10 relative overflow-hidden"
            >
              <button
                onClick={() => setModalOpen(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex gap-3 items-center border-b border-slate-100 pb-3">
                <div className="h-8 w-8 rounded-lg bg-primary-50 text-primary-600 flex items-center justify-center border border-primary-100">
                  <Landmark className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">
                  {activeDept ? 'Edit Department' : 'Create Department'}
                </h3>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Department Code</label>
                  <input
                    type="text"
                    {...register('code', { 
                      required: 'Code is required',
                      minLength: { value: 2, message: 'Minimum 2 characters' },
                      maxLength: { value: 10, message: 'Maximum 10 characters' }
                    })}
                    className={`block w-full px-3 py-2 bg-slate-50 border rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all uppercase ${
                      errors.code ? 'border-red-500/50' : 'border-slate-200'
                    }`}
                    placeholder="e.g. CSE"
                  />
                  {errors.code && <p className="mt-1 text-[10px] text-red-500">{errors.code.message}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Department Name</label>
                  <input
                    type="text"
                    {...register('name', { required: 'Name is required' })}
                    className={`block w-full px-3 py-2 bg-slate-50 border rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all ${
                      errors.name ? 'border-red-500/50' : 'border-slate-200'
                    }`}
                    placeholder="e.g. Computer Science & Eng"
                  />
                  {errors.name && <p className="mt-1 text-[10px] text-red-500">{errors.name.message}</p>}
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 border border-slate-200 bg-white rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-xs font-bold transition-colors shadow-lg shadow-primary-600/10"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ConfirmDeleteModal
        isOpen={deleteOpen}
        onClose={() => { setDeleteOpen(false); setDeleteId(null); }}
        onConfirm={handleDeleteConfirm}
        title="Delete Department"
        message="Are you sure you want to delete this department? This will block deletion if any Active teacher profiles or subjects map to it."
      />
    </div>
  );
};

export default DepartmentList;
