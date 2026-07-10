import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Calendar, Clock, Home, Landmark, ShieldCheck, Loader2 } from 'lucide-react';
import { assignmentService } from '../services/assignment.service.js';
import { teacherService } from '../services/teacher.service.js';
import { useToast } from '../context/ToastContext.jsx';

export const MyDuties = () => {
  const { user } = useSelector((state) => state.auth);
  const { addToast } = useToast();

  const [duties, setDuties] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchMyDuties = async () => {
      try {
        // 1) Retrieve matching Teacher profile by email search query
        const teacherProfileRes = await teacherService.getTeachers({ search: user.email });
        const teacherProfile = teacherProfileRes.data.teachers.find(
          (t) => t.email.toLowerCase() === user.email.toLowerCase()
        );

        if (!teacherProfile) {
          setDuties([]);
          setIsLoading(false);
          return;
        }

        // 2) Fetch assignments filtered by resolved teacher ID
        const assignmentsRes = await assignmentService.getAssignments({
          teacher: teacherProfile._id,
          limit: 100
        });

        setDuties(assignmentsRes.data.assignments);
      } catch (err) {
        addToast('Error loading your invigilation duties', 'error');
      } finally {
        setIsLoading(false);
      }
    };

    if (user?.email) {
      fetchMyDuties();
    }
  }, [user, addToast]);

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header Info */}
      <div className="space-y-1">
        <h1 className="text-xl font-bold text-slate-900 leading-none">My Assigned Duties</h1>
        <p className="text-xs text-slate-500 font-medium">Your personal scheduled invigilation slots and exam details</p>
      </div>

      {/* Grid listing table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-400 text-[10px] font-extrabold uppercase tracking-wider select-none">
                <th className="px-6 py-4">Subject</th>
                <th className="px-6 py-4">Exam Name</th>
                <th className="px-6 py-4">Date & Time</th>
                <th className="px-6 py-4">Room / Venue</th>
                <th className="px-6 py-4 text-center">Session</th>
                <th className="px-6 py-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs font-semibold text-slate-700">
              {isLoading ? (
                Array.from({ length: 3 }).map((_, idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td className="px-6 py-4.5"><div className="h-4 w-16 bg-slate-100 rounded" /></td>
                    <td className="px-6 py-4.5"><div className="h-4 w-36 bg-slate-100 rounded" /></td>
                    <td className="px-6 py-4.5"><div className="h-4 w-28 bg-slate-100 rounded" /></td>
                    <td className="px-6 py-4.5"><div className="h-4 w-12 bg-slate-100 rounded" /></td>
                    <td className="px-6 py-4.5"><div className="h-4 w-14 bg-slate-100 rounded mx-auto" /></td>
                    <td className="px-6 py-4.5"><div className="h-5 w-16 bg-slate-100 rounded-full mx-auto" /></td>
                  </tr>
                ))
              ) : (
                duties.map((duty) => (
                  <tr key={duty._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4.5">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-bold text-primary-600 text-[10px] uppercase bg-primary-50 border border-primary-100 px-2 py-0.5 rounded w-fit">
                          {duty.exam?.subject?.code || 'N/A'}
                        </span>
                        <span className="text-[10px] text-slate-400 font-medium truncate max-w-[120px]">
                          {duty.exam?.subject?.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4.5 font-bold text-slate-900">
                      <div className="flex flex-col gap-0.5">
                        <span>{duty.exam?.name}</span>
                        <span className="text-[10px] text-slate-400 font-bold uppercase">
                          Sem {duty.exam?.semester}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4.5">
                      <div className="flex flex-col gap-0.5">
                        <span>{formatDate(duty.date)}</span>
                        <span className="text-[10px] text-slate-400 font-medium flex items-center gap-1">
                          <Clock className="h-3 w-3" /> {duty.exam?.startTime} - {duty.exam?.endTime}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4.5">
                      <span className="font-bold text-slate-800 bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-lg text-[10px]">
                        {duty.room?.roomNumber || 'N/A'}
                      </span>
                    </td>
                    <td className="px-6 py-4.5 text-center">
                      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                        duty.session === 'Morning' 
                          ? 'bg-amber-50 border-amber-200 text-amber-700' 
                          : 'bg-indigo-50 border-indigo-200 text-indigo-700'
                      }`}>
                        {duty.session}
                      </span>
                    </td>
                    <td className="px-6 py-4.5 text-center">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-green-50 border border-green-200 text-green-700">
                        {duty.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
              {duties.length === 0 && !isLoading && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400 italic">
                    You have no invigilation duties assigned at this time.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default MyDuties;
