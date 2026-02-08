import mongoose, { Document, Schema } from 'mongoose';
import { IUser } from './User';

export interface IPost extends Document {
    title: string;
    slug: string;
    content: string;
    author: IUser['_id'];
    status: 'draft' | 'published';
    tags: string[];
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date | null;
}

const PostSchema: Schema = new Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
        },
        slug: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
        },
        content: {
            type: String,
            required: true,
        },
        author: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        status: {
            type: String,
            enum: ['draft', 'published'],
            default: 'draft',
        },
        tags: {
            type: [String],
            default: [],
        },
        deletedAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

// Index for search
PostSchema.index({ title: 'text', content: 'text' });
PostSchema.index({ slug: 1 });
PostSchema.index({ tags: 1 });
PostSchema.index({ author: 1 });

export default mongoose.model<IPost>('Post', PostSchema);
