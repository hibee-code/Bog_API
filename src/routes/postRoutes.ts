import express from 'express'; // Fix: express is a default export
import {
    createPost,
    getPosts,
    getPostBySlug,
    updatePost,
    deletePost,
} from '../controllers/postController';
import { protect } from '../middlewares/authMiddleware';

const router = express.Router();

import jwt from 'jsonwebtoken';
import User, { IUser } from '../models/User';

const optionalProtect = async (req: any, res: any, next: any) => {
    let token;
    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        try {
            token = req.headers.authorization.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as { id: string };
            req.user = await User.findById(decoded.id).select('-password');
        } catch (error) {
            console.error("Optional auth failed:", error);
            // Continue without user
        }
    }
    next();
};

router.route('/')
    .post(protect, createPost)
    .get(optionalProtect, getPosts);

router.route('/:slug').get(getPostBySlug);

router.route('/:id')
    .put(protect, updatePost)
    .delete(protect, deletePost);

export default router;
