import { Request, Response } from 'express';
import Category from '../models/Category';
import { sendSuccess, sendError } from '../utils/response.utils';
import { AuthRequest } from '../middlewares/auth.middleware';

export const getCategories = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const categories = await Category.find({ userId: req.userId }).sort({ createdAt: -1 });
    sendSuccess(res, categories);
  } catch (err) {
    sendError(res, 'Failed to fetch categories', 500, err);
  }
};

export const createCategory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, colorHex, icon } = req.body;
    if (!name) { sendError(res, 'Category name is required', 400); return; }
    const category = await Category.create({ userId: req.userId, name, colorHex, icon });
    sendSuccess(res, category, 'Category created', 201);
  } catch (err) {
    sendError(res, 'Failed to create category', 500, err);
  }
};

export const updateCategory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const category = await Category.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      req.body,
      { new: true }
    );
    if (!category) { sendError(res, 'Category not found', 404); return; }
    sendSuccess(res, category, 'Category updated');
  } catch (err) {
    sendError(res, 'Failed to update category', 500, err);
  }
};

export const deleteCategory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const category = await Category.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!category) { sendError(res, 'Category not found', 404); return; }
    sendSuccess(res, null, 'Category deleted');
  } catch (err) {
    sendError(res, 'Failed to delete category', 500, err);
  }
};
