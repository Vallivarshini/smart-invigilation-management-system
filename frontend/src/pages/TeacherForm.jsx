import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Save, Plus, X, Calendar, BookOpen, Loader2 } from 'lucide-react';
import { teacherService } from '../services/teacher.service.js';
import { useToast } from '../context/ToastContext.jsx';

export const TeacherForm = () => {
  const { id } = useParams();
  const isEditMode = !!id;
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [departments, setDepartments] = useState([]);
  const [subjectsList, setSubjectsList] = useState([]);
  
  // Custom states for dynamic arrays
  const [selectedSubjects, setSelectedSubjects] = useState([]);
  const [leaveDates, setLeaveDates] = useState([]);
  const [newLeaveDate, setNewLeaveDate] = useState('');
  
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: {
      maxDuties: 5,
      experience: 0,
      preferredTimeSlot: 'Any',
      status: 'Active',
      availabilityStatus: 'Available'
    }
  });

  // Load Metadata & Teacher Info
  useEffect(() => {
    const loadMetadata = async () => {
      setIsLoading(true);
      try {
        const [deptRes, subjRes] = await Promise.all([
          teacherService.getDepartments(),
          teacherService.getSubjects()
        ]);
        setDepartments(deptRes.data.departments);
        setSubjectsList(subjRes.data.subjects);

        // If Edit Mode, fetch teacher details
        if (isEditMode) {
          const teacherRes = await teacherService.getTeacher(id);
          const teacher = teacherRes.data.teacher;
          
          // Populate fields
          reset({
            employeeId: teacher.employeeId,
            name: teacher.name,
            email: teacher.email,
            phone: teacher.phone,
            department: teacher.department?._id || teacher.department,
            designation: teacher.designation,
            maxDuties: teacher.maxDuties,
            experience: teacher.experience,
            preferredTimeSlot: teacher.preferredTimeSlot,
            status: teacher.status,
            availabilityStatus: teacher.availabilityStatus
          });

          // Set subjects & leaves
          setSelectedSubjects(teacher.subjects || []);
          setLeaveDates(teacher.leaveDates ? teacher.leaveDates.map(d => d.split('T')[0]) : []);
        }
      } catch (err) {
        addToast(err.response?.data?.message || 'Error loading form options', 'error');
        navigate('/users');
      } finally {
        setIsLoading(false);
      }
    };

    loadMetadata();
  }, [id, isEditMode, reset, navigate, addToast]);

  // Handle Subject Tag additions
  const handleAddSubject = (e) => {
    const subjectId = e.target.value;
    if (!subjectId) return;

    const subject = subjectsList.find(s => s._id === subjectId);
    if (subject && !selectedSubjects.some(s => s._id === subjectId)) {
      setSelectedSubjects([...selectedSubjects, subject]);
    }
    e.target.value = ''; // reset select
  };

  const handleRemoveSubject = (subjectId) => {
    setSelectedSubjects(selectedSubjects.filter(s => s._id !== subjectId));
  };

  // Handle Leave Date additions
  const handleAddLeaveDate = () => {
    if (!newLeaveDate) return;
    if (leaveDates.includes(newLeaveDate)) {
      addToast('Date is already added to leaves', 'warning');
      return;
    }
    setLeaveDates([...leaveDates, newLeaveDate].sort());
    setNewLeaveDate('');
  };

  const handleRemoveLeaveDate = (date) => {
    setLeaveDates(leaveDates.filter(d => d !== date));
  };

  // Submit Form
  const onSubmit = async (data) => {
    setIsSubmitting(true);
    
    // Combine states into submit object
    const submitData = {
      ...data,
      subjects: selectedSubjects.map(s => s._id),
      leaveDates: leaveDates
    };

    try {
      if (isEditMode) {
        await teacherService.updateTeacher(id, submitData);
        addToast('Teacher details updated successfully!', 'success');
      } else {
        await teacherService.createTeacher(submitData);
        addToast('Teacher created successfully!', 'success');
      }
      navigate('/users'); // Navigate back to the list page (placeholder user management)
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to submit form', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary-500" />
          <p className="text-sm font-medium text-slate-500">Loading profile configuration...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Navigation and Title */}
      <div className="flex items-center gap-4">
        <Link 
          to="/users" 
          className="p-2 border border-slate-200 bg-white rounded-xl text-slate-500 hover:text-slate-700 transition-colors shadow-sm"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div className="space-y-1">
          <h1 className="text-xl font-bold text-slate-900 leading-none">
            {isEditMode ? 'Edit Teacher Profile' : 'Add New Teacher'}
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            {isEditMode ? 'Update teacher details and constraints' : 'Create a new invigilator record'}
          </p>
        </div>
      </div>

      {/* Main Form Cards */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* General Information Card */}
          <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-4">
            <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">Employment Information</h2>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Employee ID</label>
                <input
                  type="text"
                  disabled={isEditMode}
                  {...register('employeeId', { required: 'Employee ID is required' })}
                  className={`block w-full px-3 py-2 bg-slate-50 border rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all disabled:opacity-60 ${
                    errors.employeeId ? 'border-red-500/50' : 'border-slate-200'
                  }`}
                  placeholder="e.g. T1001"
                />
                {errors.employeeId && <p className="mt-1 text-[10px] text-red-500">{errors.employeeId.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Designation</label>
                <input
                  type="text"
                  {...register('designation', { required: 'Designation is required' })}
                  className={`block w-full px-3 py-2 bg-slate-50 border rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all ${
                    errors.designation ? 'border-red-500/50' : 'border-slate-200'
                  }`}
                  placeholder="e.g. Assistant Professor"
                />
                {errors.designation && <p className="mt-1 text-[10px] text-red-500">{errors.designation.message}</p>}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name</label>
              <input
                type="text"
                {...register('name', { required: 'Name is required' })}
                className={`block w-full px-3 py-2 bg-slate-50 border rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all ${
                  errors.name ? 'border-red-500/50' : 'border-slate-200'
                }`}
                placeholder="e.g. Dr. John Doe"
              />
              {errors.name && <p className="mt-1 text-[10px] text-red-500">{errors.name.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Department</label>
              <select
                {...register('department', { required: 'Department is required' })}
                className={`block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all ${
                  errors.department ? 'border-red-500/50' : ''
                }`}
              >
                <option value="">Select Department</option>
                {departments.map(d => (
                  <option key={d._id} value={d._id}>{d.name} ({d.code})</option>
                ))}
              </select>
              {errors.department && <p className="mt-1 text-[10px] text-red-500">{errors.department.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Experience (Years)</label>
                <input
                  type="number"
                  {...register('experience', { valueAsNumber: true, min: 0 })}
                  className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Max Duties</label>
                <input
                  type="number"
                  {...register('maxDuties', { valueAsNumber: true, min: 0 })}
                  className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
                />
              </div>
            </div>
          </div>

          {/* Contact and Status Card */}
          <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-4">
            <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">Contact & Scheduling Setup</h2>
            
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email Address</label>
              <input
                type="email"
                {...register('email', { 
                  required: 'Email is required',
                  pattern: { value: /^\S+@\S+$/i, message: 'Invalid email' }
                })}
                className={`block w-full px-3 py-2 bg-slate-50 border rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all ${
                  errors.email ? 'border-red-500/50' : 'border-slate-200'
                }`}
                placeholder="teacher@college.edu"
              />
              {errors.email && <p className="mt-1 text-[10px] text-red-500">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Phone Number</label>
              <input
                type="text"
                {...register('phone', { 
                  required: 'Phone is required',
                  pattern: { value: /^\+?[0-9\s-]{10,15}$/, message: 'Invalid phone (10-15 digits)' }
                })}
                className={`block w-full px-3 py-2 bg-slate-50 border rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all ${
                  errors.phone ? 'border-red-500/50' : 'border-slate-200'
                }`}
                placeholder="+919876543210"
              />
              {errors.phone && <p className="mt-1 text-[10px] text-red-500">{errors.phone.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Preferred Slot</label>
                <select
                  {...register('preferredTimeSlot')}
                  className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
                >
                  <option value="Any">Any Slot</option>
                  <option value="Morning">Morning Only</option>
                  <option value="Afternoon">Afternoon Only</option>
                  <option value="Evening">Evening Only</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Status</label>
                <select
                  {...register('status')}
                  className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Availability Status</label>
              <select
                {...register('availabilityStatus')}
                className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
              >
                <option value="Available">Available</option>
                <option value="Unavailable">Unavailable</option>
              </select>
            </div>
          </div>
        </div>

        {/* Subjects Allocation Card */}
        <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-2">
            <BookOpen className="h-4.5 w-4.5 text-primary-500" />
            Assigned Subjects
          </h2>
          
          <div className="max-w-md">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Select and Add Subjects</label>
            <select
              onChange={handleAddSubject}
              defaultValue=""
              className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
            >
              <option value="">Select subject to map...</option>
              {subjectsList.map(s => (
                <option key={s._id} value={s._id}>{s.code} - {s.name}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            {selectedSubjects.map(s => (
              <span 
                key={s._id}
                className="text-xs font-medium px-3 py-1 bg-primary-50 border border-primary-200 text-primary-700 rounded-full flex items-center gap-1.5"
              >
                <span className="font-bold">{s.code}</span>
                <span>{s.name}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveSubject(s._id)}
                  className="text-primary-500 hover:text-primary-800 transition-colors p-0.5"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
            {selectedSubjects.length === 0 && (
              <p className="text-xs text-slate-400 italic">No subjects selected yet.</p>
            )}
          </div>
        </div>

        {/* Leaves Schedule Card */}
        <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-2">
            <Calendar className="h-4.5 w-4.5 text-primary-500" />
            Leaves Calendar Schedule
          </h2>

          <div className="flex gap-2 max-w-sm">
            <input
              type="date"
              value={newLeaveDate}
              onChange={(e) => setNewLeaveDate(e.target.value)}
              className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
            />
            <button
              type="button"
              onClick={handleAddLeaveDate}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1 flex-shrink-0"
            >
              <Plus className="h-4 w-4" /> Add Date
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
            {leaveDates.map((date) => (
              <span 
                key={date}
                className="text-xs font-semibold px-3 py-1.5 bg-red-50 border border-red-200 text-red-700 rounded-lg flex items-center justify-between"
              >
                <span>{new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveLeaveDate(date)}
                  className="text-red-400 hover:text-red-700 transition-colors p-0.5"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
            {leaveDates.length === 0 && (
              <p className="text-xs text-slate-400 italic">No leaves scheduled.</p>
            )}
          </div>
        </div>

        {/* Submit Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
          <Link
            to="/users"
            className="px-5 py-2.5 border border-slate-200 bg-white rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-5 py-2.5 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 shadow-lg shadow-primary-600/10 disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Saving Profile...</span>
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                <span>{isEditMode ? 'Update Teacher' : 'Save Teacher'}</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default TeacherForm;
