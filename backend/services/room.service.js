import { Room } from '../models/room.model.js';
import { AppError } from '../utilities/appError.js';

export const createRoom = async (roomData) => {
  const { roomNumber } = roomData;

  const existingRoom = await Room.findOne({ roomNumber: roomNumber.toUpperCase() });
  if (existingRoom) {
    throw new AppError(`Room number ${roomNumber} already exists`, 400);
  }

  return await Room.create(roomData);
};

export const getRooms = async (queryParams = {}) => {
  const {
    page = 1,
    limit = 10,
    search = '',
    status,
    sortBy = 'roomNumber',
    sortOrder = 'asc'
  } = queryParams;

  const query = {};

  if (search) {
    const searchRegex = new RegExp(search, 'i');
    query.$or = [{ roomNumber: searchRegex }, { blockName: searchRegex }];
  }

  if (status) {
    query.status = status;
  }

  const pageNum = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);
  const skip = (pageNum - 1) * limitNum;

  const sort = {};
  sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

  const [rooms, totalCount] = await Promise.all([
    Room.find(query).sort(sort).skip(skip).limit(limitNum),
    Room.countDocuments(query)
  ]);

  const totalPages = Math.ceil(totalCount / limitNum);

  return {
    rooms,
    totalCount,
    totalPages,
    currentPage: pageNum,
    limit: limitNum
  };
};

export const getRoomById = async (id) => {
  const room = await Room.findById(id);
  if (!room) {
    throw new AppError('Room not found', 404);
  }
  return room;
};

export const updateRoom = async (id, roomData) => {
  const room = await Room.findById(id);
  if (!room) {
    throw new AppError('Room not found', 404);
  }

  if (roomData.roomNumber && roomData.roomNumber.toUpperCase() !== room.roomNumber) {
    const duplicateRoom = await Room.findOne({ roomNumber: roomData.roomNumber.toUpperCase() });
    if (duplicateRoom) {
      throw new AppError(`Room number ${roomData.roomNumber} is already in use`, 400);
    }
  }

  Object.keys(roomData).forEach((key) => {
    if (roomData[key] !== undefined) {
      room[key] = roomData[key];
    }
  });

  return await room.save();
};

export const deleteRoom = async (id) => {
  const room = await Room.findById(id);
  if (!room) {
    throw new AppError('Room not found', 404);
  }

  // Future phase: check if active exam assignments map to this room.
  return await Room.findByIdAndDelete(id);
};
