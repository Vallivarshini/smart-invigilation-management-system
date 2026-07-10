import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, BookOpen, Home, Landmark, ShieldCheck, Loader2 } from 'lucide-react';
import { examService } from '../services/exam.service.js';
import { teacherService } from '../services/teacher.service.js'; // to reuse getDepartments/getSubjects
import { roomService } from '../services/room.service.js';
import { useToast } from '../context/ToastContext.jsx';

export const ExamFormModal = ({ isOpen, onClose, activeExam, onSuccess }) => {
  if (!isOpen) return null;

  const { addToast } = useToast();
  
  const [departments, setDepartments] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [rooms, setRooms] = useState([]);
  
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, handleSubmit, watch, reset, formState: { errors } } = useForm();
  
  const watchRoomId = watch('room');
  const watchNumStudents = watch('numberOfStudents') || 0;

  // Load selection options
  useEffect(() => {
    const loadMetadata = async () => {
      setIsLoading(true);
      try {
        const [deptRes, subjRes, roomRes] = await Promise.all([
          teacherService.getDepartments(),
          teacherService.getSubjects(),
          roomService.getRooms({ limit: 100 })
        ]);
        
        setDepartments(deptRes.data.departments);
        setSubjects(subjRes.data.subjects);
        // Only active rooms are eligible for exam schedules
        setRooms(roomRes.data.rooms.filter(r => r.status === 'Active'));

        if (activeExam) {
          reset({
            name: activeExam.name,
            department: activeExam.department?._id || activeExam.department,
            subject: activeExam.subject?._id || activeExam.subject,
            semester: activeExam.semester,
            date: activeExam.date ? activeExam.date.split('T')[0] : '',
            session: activeExam.session,
            startTime: activeExam.startTime,
            endTime: activeExam.endTime,
            room: activeExam.room?._id || activeExam.room,
            numberOfStudents: activeExam.numberOfStudents
          });
        } else {
          reset({
            name: '',
            department: '',
            subject: '',
            semester: '',
            date: '',
            session: 'Morning',
            startTime: '09:30',
            endTime: '12:30',
            room: '',
            numberOfStudents: 30
          });
        }
      } catch (err) {
        addToast('Failed to load scheduling selectors', 'error');
      } finally {
        setIsLoading(false);
      }
    };

    loadMetadata();
  }, [activeExam, reset, addToast]);

  // Track selected room objects to display real-time capacity checks
  useEffect(() => {
    if (watchRoomId) {
      const room = rooms.find(r => r._id === watchRoomId);
      setSelectedRoom(room || null);
    } else {
      setSelectedRoom(null);
    }
  }, [watchRoomId, rooms]);

  const onSubmit = async (data) => {
    // Validate local capacity bounds before posting to server
    if (selectedRoom && data.numberOfStudents > selectedRoom.capacity) {
      addToast(`Student count (${data.numberOfStudents}) exceeds Room capacity (${selectedRoom.capacity})`, 'warning');
      return;
    }

    setIsSubmitting(true);
    try {
      if (activeExam) {
        await examService.updateExam(activeExam._id, data);
        addToast('Exam rescheduled successfully', 'success');
      } else {
        await examService.createExam(data);
        addToast('Exam scheduled successfully', 'success');
      }
      onSuccess();
      onClose();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to save exam schedule', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => !isSubmitting && onClose()}
          className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm"
        />

        {/* Modal panel body */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 shadow-2xl z-10 relative overflow-hidden flex flex-col max-h-[90vh]"
        >
          <button
            disabled={isSubmitting}
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-100 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="flex gap-3 items-center border-b border-slate-100 pb-3">
            <div className="h-8 w-8 rounded-lg bg-primary-50 text-primary-600 flex items-center justify-center border border-primary-100">
              <Calendar className="h-4 w-4" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">
              {activeExam ? 'Reschedule Exam' : 'Schedule Exam'}
            </h3>
          </div>

          {isLoading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3">
              <Loader2 className="h-8 w-8 animate-spin text-primary-500" />
              <p className="text-xs font-semibold text-slate-400">Loading resources...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-4 overflow-y-auto pr-1 flex-1">
              {/* Exam Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Exam Name / Title</label>
                <input
                  type="text"
                  {...register('name', { required: 'Exam name is required' })}
                  className={`block w-full px-3 py-2 bg-slate-50 border rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all ${
                    errors.name ? 'border-red-500/50' : 'border-slate-200'
                  }`}
                  placeholder="e.g. End Semester Theory Exam"
                />
                {errors.name && <p className="mt-1 text-[10px] text-red-500">{errors.name.message}</p>}
              </div>

              {/* Department & Subject Selection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Department</label>
                  <select
                    {...register('department', { required: 'Department is required' })}
                    className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="">Select Department</option>
                    {departments.map(d => (
                      <option key={d._id} value={d._id}>{d.name} ({d.code})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Subject</label>
                  <select
                    {...register('subject', { required: 'Subject is required' })}
                    className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="">Select Subject</option>
                    {subjects.map(s => (
                      <option key={s._id} value={s._id}>{s.code} - {s.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Semester & Student Count */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Semester</label>
                  <input
                    type="text"
                    {...register('semester', { required: 'Semester is required' })}
                    className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="e.g. V Semester"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Number of Students</label>
                  <input
                    type="number"
                    {...register('numberOfStudents', { valueAsNumber: true, required: 'Student count is required', min: 1 })}
                    className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>

              {/* Date & Session */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Date</label>
                  <input
                    type="date"
                    {...register('date', { required: 'Date is required' })}
                    className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Session</label>
                  <select
                    {...register('session', { required: 'Session is required' })}
                    className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                  >
                    <option value="Morning">Morning</option>
                    <option value="Afternoon">Afternoon</option>
                  </select>
                </div>
              </div>

              {/* Times */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Start Time (24h)</label>
                  <input
                    type="time"
                    {...register('startTime', { required: 'Start time is required' })}
                    className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">End Time (24h)</label>
                  <input
                    type="time"
                    {...register('endTime', { required: 'End time is required' })}
                    className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                  />
                </div>
              </div>

              {/* Room Selection */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Room / Venue</label>
                <select
                  {...register('room', { required: 'Room is required' })}
                  className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">Select Exam Room</option>
                  {rooms.map(r => (
                    <option key={r._id} value={r._id}>{r.roomNumber} (Max Capacity: {r.capacity})</option>
                  ))}
                </select>
              </div>

              {/* Real-time Room capacity limits indicator */}
              {selectedRoom && (
                <div className={`p-3 rounded-xl border text-[11px] font-semibold leading-normal ${
                  watchNumStudents > selectedRoom.capacity
                    ? 'bg-red-50 border-red-200 text-red-700'
                    : 'bg-slate-50 border-slate-200 text-slate-600'
                }`}>
                  <p><strong>Venue Capacity:</strong> {selectedRoom.capacity} seats</p>
                  <p><strong>Allocated Students:</strong> {watchNumStudents} students</p>
                  {watchNumStudents > selectedRoom.capacity && (
                    <p className="mt-1 font-bold text-red-600">❌ Error: Student size exceeds available room seating!</p>
                  )}
                  {watchNumStudents < selectedRoom.capacity && (
                    <p className="mt-1 text-slate-400 font-medium">✔️ Room size meets class limits.</p>
                  )}
                  <p className="mt-1 text-[10px] text-slate-400 font-medium">
                    * Required Invigilators: { (watchNumStudents >= 40 || selectedRoom.capacity >= 60) ? '2 Invigilators' : '1 Invigilator' }
                  </p>
                </div>
              )}

              {/* Actions */}
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={onClose}
                  className="px-4 py-2 border border-slate-200 bg-white rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || (selectedRoom && watchNumStudents > selectedRoom.capacity)}
                  className="px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-xs font-bold transition-colors shadow-lg shadow-primary-600/10 disabled:opacity-50"
                >
                  {isSubmitting ? 'Scheduling...' : 'Save Schedule'}
                </button>
              </div>
            </form>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ExamFormModal;
