const DiscussionPost = require('../models/DiscussionPost');

const getPosts = async (req, res) => {
  const posts = await DiscussionPost.find({ course: req.params.courseId })
    .populate('author', 'name avatar role')
    .populate('replies.author', 'name avatar role')
    .sort({ isPinned: -1, createdAt: -1 });
  res.json(posts);
};

const createPost = async (req, res) => {
  const post = await DiscussionPost.create({
    course: req.params.courseId,
    author: req.user._id,
    title: req.body.title,
    content: req.body.content,
  });
  await post.populate('author', 'name avatar role');
  res.status(201).json(post);
};

const addReply = async (req, res) => {
  const post = await DiscussionPost.findById(req.params.postId);
  if (!post) return res.status(404).json({ message: 'Post not found' });
  post.replies.push({ author: req.user._id, content: req.body.content });
  await post.save();
  await post.populate('replies.author', 'name avatar role');
  res.json(post);
};

const upvotePost = async (req, res) => {
  const post = await DiscussionPost.findById(req.params.postId);
  if (!post) return res.status(404).json({ message: 'Post not found' });
  const idx = post.upvotes.indexOf(req.user._id);
  if (idx === -1) post.upvotes.push(req.user._id);
  else post.upvotes.splice(idx, 1);
  await post.save();
  res.json({ upvotes: post.upvotes.length });
};

const upvoteReply = async (req, res) => {
  const post = await DiscussionPost.findById(req.params.postId);
  if (!post) return res.status(404).json({ message: 'Post not found' });
  const reply = post.replies.id(req.params.replyId);
  if (!reply) return res.status(404).json({ message: 'Reply not found' });
  const idx = reply.upvotes.indexOf(req.user._id);
  if (idx === -1) reply.upvotes.push(req.user._id);
  else reply.upvotes.splice(idx, 1);
  await post.save();
  res.json({ upvotes: reply.upvotes.length });
};

const deletePost = async (req, res) => {
  const post = await DiscussionPost.findById(req.params.postId);
  if (!post) return res.status(404).json({ message: 'Post not found' });
  if (post.author.toString() !== req.user._id.toString() && req.user.role !== 'admin')
    return res.status(403).json({ message: 'Not authorized' });
  await post.deleteOne();
  res.json({ message: 'Post deleted' });
};

module.exports = { getPosts, createPost, addReply, upvotePost, upvoteReply, deletePost };
