const mongoose = require('mongoose');
const { POST_VISIBILITY } = require('../constants');

const { Schema } = mongoose;

const PostSchema = new Schema(
  {
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    content: { type: String, required: true, trim: true, maxlength: 3000 },
    image: [{ type: String }],
    video: { type: String, default: null },

    likes: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    likesCount: { type: Number, default: 0 },
    commentsCount: { type: Number, default: 0 },
    sharesCount: { type: Number, default: 0 },

    visibility: {
      type: String,
      enum: Object.values(POST_VISIBILITY),
      default: POST_VISIBILITY.PUBLIC,
    },
    hashtags: [{ type: String, lowercase: true, trim: true }],
    mentions: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    location: { type: String, maxlength: 100, default: '' },

    isEdited: { type: Boolean, default: false },
    isDeleted: { type: Boolean, default: false }, // soft delete
  },
  { timestamps: true },
);

PostSchema.index({ content: 'text', hashtags: 'text' });
PostSchema.index({ author: 1, createdAt: -1 });
PostSchema.index({ hashtags: 1 });

// Extract hashtags/mentions automatically from content on save
PostSchema.pre('validate', function extractTags(next) {
  if (this.isModified('content')) {
    const hashtagRegex = /#(\w+)/g;
    const matches = this.content.match(hashtagRegex) || [];
    this.hashtags = [...new Set(matches.map((h) => h.slice(1).toLowerCase()))];
  }
  next();
});

module.exports = mongoose.model('Post', PostSchema);
