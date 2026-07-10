import * as examService from '../services/exam.service.js';
import { asyncHandler } from '../utilities/asyncHandler.js';
import { sendResponse } from '../utilities/response.js';
import { AppError } from '../utilities/appError.js';

export const createExam = asyncHandler(async (req, res, next) => {
  const exam = await examService.createExam(req.body);
  sendResponse(res, 217, true, 'Exam scheduled successfully', { exam });
});

export const getExams = asyncHandler(async (req, res, next) => {
  const data = await examService.getExams(req.query);
  sendResponse(res, 200, true, 'Exams fetched successfully', data);
});

export const getExamById = asyncHandler(async (req, res, next) => {
  const exam = await examService.getExamById(req.params.id);
  sendResponse(res, 200, true, 'Exam details fetched successfully', { exam });
});

export const updateExam = asyncHandler(async (req, res, next) => {
  const exam = await examService.updateExam(req.params.id, req.body);
  sendResponse(res, 200, true, 'Exam rescheduled successfully', { exam });
});

export const deleteExam = asyncHandler(async (req, res, next) => {
  await examService.deleteExam(req.params.id);
  sendResponse(res, 200, true, 'Exam deleted successfully');
});

export const importExams = asyncHandler(async (req, res, next) => {
  if (!req.file) {
    return next(new AppError('Please upload a CSV file', 400));
  }

  const report = await examService.importExamsCSV(req.file.path);
  sendResponse(res, 200, true, 'CSV processed successfully', report);
});
