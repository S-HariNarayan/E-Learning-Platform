import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { FiCheckCircle, FiCircle, FiDownload, FiMessageSquare, FiChevronDown, FiChevronUp, FiAward, FiLock } from 'react-icons/fi';
import { courseAPI, enrollmentAPI, discussionAPI, quizAPI } from '../api/services';
import Spinner from '../components/common/Spinner';
import ProgressBar from '../components/common/ProgressBar';
import toast from 'react-hot-toast';

export default function LearnPage() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const [course, setCourse] = useState(null);
  const [enrollment, setEnrollment] = useState(null);
  const [activeLesson, setActiveLesson] = useState(null);
  const [openSections, setOpenSections] = useState({ 0: true });
  const [quizzes, setQuizzes] = useState([]);
  const [posts, setPosts] = useState([]);
  const [tab, setTab] = useState('content');
  const [newPost, setNewPost] = useState({ title: '', content: '' });
  const [replyContent, setReplyContent] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      courseAPI.getOne(courseId), 
      enrollmentAPI.checkEnrollment(courseId),
      quizAPI.getCourseQuizzes(courseId)
    ])
      .then(([c, e, q]) => {
        if (!e.data.enrolled) { navigate(`/courses/${courseId}`); return; }
        setCourse(c.data);
        setEnrollment(e.data.enrollment);
        setQuizzes(q.data);
        const firstLesson = c.data.sections?.[0]?.lessons?.[0];
        if (firstLesson) setActiveLesson(firstLesson);
      }).catch(() => navigate('/courses'))
      .finally(() => setLoading(false));
  }, [courseId, navigate]);

  useEffect(() => {
    if (tab === 'discussion') discussionAPI.getPosts(courseId).then(r => setPosts(r.data)).catch(() => {});
  }, [tab, courseId]);

  const markComplete = async (lessonId) => {
    try {
      const res = await enrollmentAPI.updateProgress(courseId, lessonId);
      setEnrollment(res.data);
      if (res.data.isCompleted) toast.success('🎉 Course completed! Certificate generated!');
    } catch { toast.error('Failed to update progress'); }
  };

  const handleVideoEnded = () => {
    if (activeLesson && !isCompleted(activeLesson._id)) {
      markComplete(activeLesson._id);
    }
  };

  const isCompleted = (lessonId) => enrollment?.completedLessons?.includes(lessonId);

  const handlePostSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await discussionAPI.createPost(courseId, newPost);
      setPosts(p => [res.data, ...p]);
      setNewPost({ title: '', content: '' });
      toast.success('Post created!');
    } catch { toast.error('Failed to create post'); }
  };

  const handleReply = async (postId) => {
    if (!replyContent[postId]?.trim()) return;
    try {
      const res = await discussionAPI.addReply(postId, { content: replyContent[postId] });
      setPosts(p => p.map(post => post._id === postId ? res.data : post));
      setReplyContent(r => ({ ...r, [postId]: '' }));
    } catch { toast.error('Failed to add reply'); }
  };

  const handleUpvote = async (postId) => {
    try {
      await discussionAPI.upvotePost(postId);
      const res = await discussionAPI.getPosts(courseId);
      setPosts(res.data);
    } catch { }
  };

  if (loading) return <Spinner fullScreen />;
  if (!course) return null;

  return (
    <div className="flex h-[calc(100vh-4rem)] overflow-hidden">
      {/* Sidebar */}
      <div className="w-80 flex-shrink-0 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 overflow-y-auto hidden lg:block">
        <div className="p-4 border-b border-gray-200 dark:border-gray-800">
          <h2 className="font-bold text-gray-900 dark:text-white text-sm line-clamp-2">{course.title}</h2>
          <div className="mt-2">
            <ProgressBar value={enrollment?.progress || 0} />
          </div>
        </div>
        <div className="p-2">
          {course.sections?.map((section, si) => (
            <div key={section._id} className="mb-1">
              <button onClick={() => setOpenSections(p => ({ ...p, [si]: !p[si] }))}
                className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 text-left">
                <span className="text-sm font-semibold text-gray-900 dark:text-white">{section.title}</span>
                {openSections[si] ? <FiChevronUp size={14} /> : <FiChevronDown size={14} />}
              </button>
              {openSections[si] && section.lessons?.map((lesson) => (
                <button key={lesson._id} onClick={() => setActiveLesson(lesson)}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left transition-colors ${activeLesson?._id === lesson._id ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400' : 'hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'}`}>
                  {isCompleted(lesson._id)
                    ? <FiCheckCircle className="text-green-500 flex-shrink-0" size={14} />
                    : <FiCircle className="text-gray-400 flex-shrink-0" size={14} />}
                  <span className="text-xs line-clamp-2">{lesson.title}</span>
                </button>
              ))}
            </div>
          ))}

          {/* Final Assessment Section */}
          {quizzes.length > 0 && (
            <div className="mt-4 px-2">
              <h3 className="px-3 py-2 text-xs font-bold text-gray-500 uppercase tracking-wider">Assessment</h3>
              {quizzes.map(quiz => {
                const canTakeAssessment = enrollment?.isCompleted || enrollment?.progress === 100;
                return (
                <button key={quiz._id} onClick={() => canTakeAssessment ? navigate(`/quiz/${quiz._id}`) : toast.error('Please complete all lessons first to unlock the assessment!')}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all border border-transparent ${canTakeAssessment ? 'hover:bg-primary-50 dark:hover:bg-primary-900/20 text-gray-700 dark:text-gray-300 hover:border-primary-200 dark:hover:border-primary-800' : 'opacity-60 cursor-not-allowed bg-gray-50 dark:bg-gray-800 text-gray-500'}`}>
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${canTakeAssessment ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-600' : 'bg-gray-200 dark:bg-gray-700 text-gray-400'}`}>
                    {canTakeAssessment ? <FiAward size={18} /> : <FiLock size={18} />}
                  </div>
                  <div className="text-left">
                    <p className={`text-sm font-bold line-clamp-1 ${canTakeAssessment ? 'text-gray-900 dark:text-white' : 'text-gray-500'}`}>{quiz.title}</p>
                    <p className="text-[10px] text-gray-500">{canTakeAssessment ? '10 Random Questions' : 'Complete course to unlock'}</p>
                  </div>
                </button>
              )})}
            </div>
          )}
        </div>
      </div>

      {/* Main */}
      <div className="flex-1 overflow-y-auto">
        {activeLesson ? (
          <div>
            {/* Video */}
            <div className="relative pt-[56.25%] bg-black w-full overflow-hidden">
              {activeLesson.videoUrl ? (
                activeLesson.videoUrl.includes('youtube') || activeLesson.videoUrl.includes('youtu.be') ? (
                  <iframe 
                    src={activeLesson.videoUrl.replace('watch?v=', 'embed/')} 
                    className="absolute top-0 left-0 w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen 
                    title={activeLesson.title} 
                  />
                ) : (
                  <video 
                    controls 
                    className="absolute top-0 left-0 w-full h-full" 
                    src={activeLesson.videoUrl} 
                    onEnded={handleVideoEnded}
                  />
                )
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-gray-400">No video available</div>
              )}
            </div>

            {/* Lesson Info */}
            <div className="p-6">
              <div className="flex items-start justify-between gap-4 mb-4">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{activeLesson.title}</h1>
                <div className="flex gap-2 flex-shrink-0">
                  {activeLesson.notesUrl && (
                    <a href={activeLesson.notesUrl} download className="btn-secondary flex items-center gap-2 text-sm">
                      <FiDownload size={14} /> Notes
                    </a>
                  )}
                  {!isCompleted(activeLesson._id) && (
                    <button onClick={() => markComplete(activeLesson._id)} className="btn-primary flex items-center gap-2 text-sm">
                      <FiCheckCircle size={14} /> Mark Complete
                    </button>
                  )}
                </div>
              </div>
              {activeLesson.description && <p className="text-gray-600 dark:text-gray-400">{activeLesson.description}</p>}
            </div>

            {/* Tabs */}
            <div className="border-t border-gray-200 dark:border-gray-800 px-6">
              <div className="flex gap-4 border-b border-gray-200 dark:border-gray-800">
                {['content', 'discussion'].map(t => (
                  <button key={t} onClick={() => setTab(t)}
                    className={`py-3 px-1 text-sm font-medium border-b-2 transition-colors capitalize ${tab === t ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}>
                    {t === 'discussion' ? <span className="flex items-center gap-1"><FiMessageSquare size={14} />Discussion</span> : 'Overview'}
                  </button>
                ))}
              </div>

              {tab === 'discussion' && (
                <div className="py-6">
                  <form onSubmit={handlePostSubmit} className="card p-4 mb-6">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Ask a Question</h3>
                    <input className="input mb-3" placeholder="Title" value={newPost.title}
                      onChange={e => setNewPost(p => ({ ...p, title: e.target.value }))} required />
                    <textarea className="input" rows={3} placeholder="Describe your question..."
                      value={newPost.content} onChange={e => setNewPost(p => ({ ...p, content: e.target.value }))} required />
                    <button type="submit" className="btn-primary mt-3 text-sm">Post Question</button>
                  </form>

                  <div className="space-y-4">
                    {posts.map(post => (
                      <div key={post._id} className="card p-4">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h4 className="font-semibold text-gray-900 dark:text-white">{post.title}</h4>
                            <p className="text-xs text-gray-500">{post.author?.name} · {post.author?.role}</p>
                          </div>
                          <button onClick={() => handleUpvote(post._id)} className="flex items-center gap-1 text-xs text-gray-500 hover:text-primary-600">
                            👍 {post.upvotes?.length}
                          </button>
                        </div>
                        <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">{post.content}</p>
                        {post.replies?.map(reply => (
                          <div key={reply._id} className="ml-4 pl-4 border-l-2 border-gray-200 dark:border-gray-700 mb-2">
                            <p className="text-xs text-gray-500 mb-1">{reply.author?.name} · {reply.author?.role}</p>
                            <p className="text-sm text-gray-700 dark:text-gray-300">{reply.content}</p>
                          </div>
                        ))}
                        <div className="flex gap-2 mt-3">
                          <input className="input text-sm flex-1" placeholder="Write a reply..."
                            value={replyContent[post._id] || ''} onChange={e => setReplyContent(r => ({ ...r, [post._id]: e.target.value }))} />
                          <button onClick={() => handleReply(post._id)} className="btn-secondary text-sm px-3">Reply</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-full text-gray-500">Select a lesson to start learning</div>
        )}
      </div>
    </div>
  );
}
