import { Request, Response } from 'express';
import Post from '../models/Post';
import { IUser } from '../models/User';

// User requested "slug (unique, generated from title)".
// I'll assume valid input for now or use a simple replace.

const generateSlug = (title: string) => {
    return title
        .toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '');
};

interface AuthRequest extends Request {
    user?: IUser;
}

export const createPost = async (req: AuthRequest, res: Response) => {
    try {
        const { title, content, tags, status } = req.body;

        if (!title || !content) {
            return res.status(400).json({ message: 'Title and content are required' });
        }

        let slug = generateSlug(title);

        // Check for existing slug and append number if needed
        let slugExists = await Post.findOne({ slug });
        let counter = 1;
        while (slugExists) {
            slug = `${generateSlug(title)}-${counter}`;
            slugExists = await Post.findOne({ slug });
            counter++;
        }

        const post = await Post.create({
            title,
            slug,
            content,
            tags,
            status,
            author: req.user?._id,
        });

        res.status(201).json(post);
    } catch (error) {
        res.status(500).json({ message: (error as Error).message });
    }
};

export const getPosts = async (req: AuthRequest, res: Response) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 10;
        const skip = (page - 1) * limit;

        const { search, tag, author, status } = req.query;

        const query: any = { deletedAt: null };

        // Status filtering logic
        if (req.user) {
            // Authenticated user
            if (status) {
                query.status = status;
            }

            if (query.status === 'draft') {
                query.author = req.user._id;
            } else if (!query.status) {
                query.$or = [
                    { status: 'published' },
                    { author: req.user._id }
                ];
            }
        } else {
            // Public user
            query.status = 'published';
        }

        if (search) {
            query.$text = { $search: search as string };
        }

        if (tag) {
            query.tags = tag;
        }

        if (author) {
            query.author = author;
        }

        const posts = await Post.find(query)
            .populate('author', 'name email')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await Post.countDocuments(query);

        res.json({
            posts,
            page,
            pages: Math.ceil(total / limit),
            total,
        });
    } catch (error) {
        res.status(500).json({ message: (error as Error).message });
    }
};

export const getPostBySlug = async (req: Request, res: Response) => {
    try {
        const post = await Post.findOne({ slug: req.params.slug, deletedAt: null })
            .populate('author', 'name email');

        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        if (post.status === 'draft') {
            return res.status(404).json({ message: 'Post not found' });
        }

        res.json(post);
    } catch (error) {
        res.status(500).json({ message: (error as Error).message });
    }
};

export const updatePost = async (req: AuthRequest, res: Response) => {
    try {
        const { title, content, tags, status } = req.body;

        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        if (post.author.toString() !== req.user?._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        post.title = title || post.title;
        post.content = content || post.content;
        post.tags = tags || post.tags;
        post.status = status || post.status;

        await post.save();

        res.json(post);
    } catch (error) {
        res.status(500).json({ message: (error as Error).message });
    }
};

export const deletePost = async (req: AuthRequest, res: Response) => {
    try {
        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        if (post.author.toString() !== req.user?._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        post.deletedAt = new Date();
        await post.save();

        res.json({ message: 'Post removed' });
    } catch (error) {
        res.status(500).json({ message: (error as Error).message });
    }
};
