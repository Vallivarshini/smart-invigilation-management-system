import React, { useEffect, useState, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useForm } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Plus, Edit, Trash, X, Loader2, Home, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';
import { roomService } from '../services/room.service.js';
import { setRooms, setLoading, setError } from '../redux/slices/roomSlice.js';
import { useToast } from '../context/ToastContext.jsx';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal.jsx';

export const RoomList = () => {
  const dispatch = useDispatch();
  const { addToast } = useToast();

  const { rooms, totalCount, totalPages, currentPage, limit, isLoading } = useSelector((state) => state.rooms);
  const { user } = useSelector((state) => state.auth);

  // Queries state
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Modals state
  const [modalOpen, setModalOpen] = useState(false);
  const [activeRoom, setActiveRoom] = useState(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm();

  const fetchRooms = useCallback(async () => {
    dispatch(setLoading(true));
    try {
      const response = await roomService.getRooms({
        page,
        limit: pageSize,
        search,
        status
      });
      dispatch(setRooms(response.data));
    } catch (err) {
      dispatch(setError(err.response?.data?.message || 'Failed to fetch rooms'));
      addToast('Error loading rooms list', 'error');
    }
  }, [dispatch, page, pageSize, search, status, addToast]);

  useEffect(() => {
    fetchRooms();
  }, [fetchRooms]);

  // Open Add Modal
  const handleOpenAdd = () => {
    setActiveRoom(null);
    reset({
      roomNumber: '',
      blockName: '',
      floor: 0,
      capacity: 30,
      status: 'Active'
    });
    setModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (room) => {
    setActiveRoom(room);
    reset({
      roomNumber: room.roomNumber,
      blockName: room.blockName,
      floor: room.floor,
      capacity: room.capacity,
      status: room.status
    });
    setModalOpen(true);
  };

  // Submit Modal Form
  const onSubmit = async (data) => {
    try {
      if (activeRoom) {
        await roomService.updateRoom(activeRoom._id, data);
        addToast('Room details updated successfully', 'success');
      } else {
        await roomService.createRoom(data);
        addToast('Room created successfully', 'success');
      }
      setModalOpen(false);
      fetchRooms();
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
      await roomService.deleteRoom(deleteId);
      addToast('Room record deleted successfully', 'success');
      fetchRooms();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to delete room', 'error');
    }
  };

  // Pagination Change
  const handlePageChange = (pageNum) => {
    if (pageNum >= 1 && pageNum <= totalPages) {
      setPage(pageNum);
    }
  };

  const isEditor = user?.role === 'Admin' || user?.role === 'HOD';

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-xl font-bold text-slate-900 leading-none">Rooms & Venues</h1>
          <p className="text-xs text-slate-500 font-medium">Manage examination rooms, floors, capacities, and layout settings</p>
        </div>

        {isEditor && (
          <button
            onClick={handleOpenAdd}
            className="px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 shadow-lg shadow-primary-600/15"
          >
            <Plus className="h-4 w-4" /> Add Room
          </button>
        )}
      </div>

      {/* Query Filter and Search Controls */}
      <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-sm flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
            <Search className="h-4 w-4" />
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by Room Number or Block Name..."
            className="block w-full pl-9 pr-4 py-2 border border-slate-200 bg-slate-50 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all placeholder-slate-400 text-slate-800 font-medium"
          />
        </div>

        <select
          value={status}
          onChange={(e) => { setStatus(e.target.value); setPage(1); }}
          className="px-3 py-2 border border-slate-200 bg-slate-50 rounded-xl text-[11px] font-semibold text-slate-600 focus:outline-none focus:ring-2 focus:ring-primary-500 flex-shrink-0"
        >
          <option value="">All Status</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>

        {(search || status) && (
          <button
            onClick={() => { setSearch(''); setStatus(''); setPage(1); }}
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
                <th className="px-6 py-4">Room No.</th>
                <th className="px-6 py-4">Block Name</th>
                <th className="px-6 py-4 text-center">Floor</th>
                <th className="px-6 py-4 text-center">Capacity</th>
                <th className="px-6 py-4 text-center">Room Type</th>
                <th className="px-6 py-4 text-center">Status</th>
                {isEditor && <th className="px-6 py-4 text-right pr-8">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs font-semibold text-slate-700">
              {isLoading ? (
                Array.from({ length: pageSize }).map((_, idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td className="px-6 py-4.5"><div className="h-4 w-12 bg-slate-100 rounded" /></td>
                    <td className="px-6 py-4.5"><div className="h-4 w-24 bg-slate-100 rounded" /></td>
                    <td className="px-6 py-4.5"><div className="h-4 w-6 bg-slate-100 rounded mx-auto" /></td>
                    <td className="px-6 py-4.5"><div className="h-4 w-8 bg-slate-100 rounded mx-auto" /></td>
                    <td className="px-6 py-4.5"><div className="h-5 w-20 bg-slate-100 rounded-full mx-auto" /></td>
                    <td className="px-6 py-4.5"><div className="h-5 w-14 bg-slate-100 rounded-full mx-auto" /></td>
                    {isEditor && <td className="px-6 py-4.5"><div className="h-4 w-16 bg-slate-100 rounded ml-auto" /></td>}
                  </tr>
                ))
              ) : (
                rooms.map((room) => (
                  <tr key={room._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4.5">
                      <span className="font-extrabold text-slate-900 bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-lg">
                        {room.roomNumber}
                      </span>
                    </td>
                    <td className="px-6 py-4.5 text-slate-700">{room.blockName}</td>
                    <td className="px-6 py-4.5 text-center">{room.floor === 0 ? 'Ground' : `${room.floor} Floor`}</td>
                    <td className="px-6 py-4.5 text-center font-bold text-slate-900">{room.capacity} seats</td>
                    <td className="px-6 py-4.5 text-center">
                      {room.isLargeRoom ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 border border-amber-200 text-amber-700">
                          <Sparkles className="h-3 w-3" /> Large Room
                        </span>
                      ) : (
                        <span className="inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-slate-50 border border-slate-200 text-slate-500">
                          Standard
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4.5 text-center">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                        room.status === 'Active' ? 'bg-green-50 border-green-200 text-green-700' : 'bg-slate-100 border-slate-200 text-slate-400'
                      }`}>
                        {room.status}
                      </span>
                    </td>
                    {isEditor && (
                      <td className="px-6 py-4.5 text-right pr-8 space-x-1.5">
                        <button
                          onClick={() => handleOpenEdit(room)}
                          className="p-1.5 border border-slate-200 bg-white rounded-lg text-slate-500 hover:text-primary-600 hover:border-primary-200 transition-all shadow-sm"
                          title="Edit"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteTrigger(room._id)}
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
              {rooms.length === 0 && !isLoading && (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-400 italic">
                    No examination rooms registered.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Paginated Footer Controls */}
        <div className="bg-slate-50 border-t border-slate-200 px-6 py-4 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500">Total: {totalCount} rooms</span>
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
                  <Home className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">
                  {activeRoom ? 'Edit Room Details' : 'Add Exam Room'}
                </h3>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">Room Number</label>
                    <input
                      type="text"
                      {...register('roomNumber', { required: 'Room No. is required' })}
                      className={`block w-full px-3 py-2 bg-slate-50 border rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all uppercase ${
                        errors.roomNumber ? 'border-red-500/50' : 'border-slate-200'
                      }`}
                      placeholder="e.g. LH201"
                    />
                    {errors.roomNumber && <p className="mt-1 text-[10px] text-red-500">{errors.roomNumber.message}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">Block Name</label>
                    <input
                      type="text"
                      {...register('blockName', { required: 'Block is required' })}
                      className={`block w-full px-3 py-2 bg-slate-50 border rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all ${
                        errors.blockName ? 'border-red-500/50' : 'border-slate-200'
                      }`}
                      placeholder="e.g. Science Block"
                    />
                    {errors.blockName && <p className="mt-1 text-[10px] text-red-500">{errors.blockName.message}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">Floor Level</label>
                    <input
                      type="number"
                      {...register('floor', { valueAsNumber: true, required: 'Floor is required' })}
                      className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
                      placeholder="e.g. 2"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">Capacity</label>
                    <input
                      type="number"
                      {...register('capacity', { valueAsNumber: true, min: 1, required: 'Capacity is required' })}
                      className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
                    />
                    {errors.capacity && <p className="mt-1 text-[10px] text-red-500">{errors.capacity.message}</p>}
                  </div>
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

                {/* Info Text about dynamic type */}
                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-[10px] font-medium text-slate-500 leading-normal">
                  💡 <strong>Room Type determination:</strong> Rooms with capacity of 60 seats or above are automatically flagged as <strong>Large Rooms</strong>, requiring two invigilators.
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
                    Save Room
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
        title="Delete Examination Room"
        message="Are you sure you want to delete this room record? This removes the room from availability slots and allocations."
      />
    </div>
  );
};

export default RoomList;
