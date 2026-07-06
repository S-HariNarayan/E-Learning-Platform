import api from './axios';

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/change-password', data),
};

export const courseAPI = {
  getAll: (params) => api.get('/courses', { params }),
  getOne: (id) => api.get(`/courses/${id}`),
  create: (data) => api.post('/courses', data),
  update: (id, data) => api.put(`/courses/${id}`, data),
  delete: (id) => api.delete(`/courses/${id}`),
  submit: (id) => api.put(`/courses/${id}/submit`),
  addSection: (id, data) => api.post(`/courses/${id}/sections`, data),
  addLesson: (id, sectionId, data) => api.post(`/courses/${id}/sections/${sectionId}/lessons`, data),
  getMyCourses: () => api.get('/courses/my-courses'),
};

export const enrollmentAPI = {
  enroll: (courseId, data) => api.post(`/enrollments/${courseId}`, data),
  getMyEnrollments: () => api.get('/enrollments/my'),
  checkEnrollment: (courseId) => api.get(`/enrollments/${courseId}/check`),
  updateProgress: (courseId, lessonId) => api.put(`/enrollments/${courseId}/progress`, { lessonId }),
  getCourseStudents: (courseId) => api.get(`/enrollments/${courseId}/students`),
};

export const quizAPI = {
  getCourseQuizzes: (courseId) => api.get(`/quizzes/course/${courseId}`),
  getQuiz: (id) => api.get(`/quizzes/${id}`),
  startAssessment: (id) => api.get(`/quizzes/${id}/start-assessment`),
  createQuiz: (courseId, data) => api.post(`/quizzes/course/${courseId}`, data),
  submitQuiz: (id, data) => api.post(`/quizzes/${id}/submit`, data),
  submitAssessmentAttempt: (attemptId, data) => api.post(`/quizzes/attempt/${attemptId}/submit`, data),
  getMyAttempts: () => api.get('/quizzes/my-attempts'),
};

export const reviewAPI = {
  getCourseReviews: (courseId) => api.get(`/reviews/course/${courseId}`),
  addReview: (courseId, data) => api.post(`/reviews/course/${courseId}`, data),
  deleteReview: (id) => api.delete(`/reviews/${id}`),
};

export const discussionAPI = {
  getPosts: (courseId) => api.get(`/discussions/course/${courseId}`),
  createPost: (courseId, data) => api.post(`/discussions/course/${courseId}`, data),
  addReply: (postId, data) => api.post(`/discussions/${postId}/replies`, data),
  upvotePost: (postId) => api.put(`/discussions/${postId}/upvote`),
  upvoteReply: (postId, replyId) => api.put(`/discussions/${postId}/replies/${replyId}/upvote`),
  deletePost: (postId) => api.delete(`/discussions/${postId}`),
};

export const certificateAPI = {
  getMyCertificates: () => api.get('/certificates/my'),
  download: (id) => api.get(`/certificates/${id}/download`, { responseType: 'blob' }),
  verify: (certId) => api.get(`/certificates/verify/${certId}`),
};

export const paymentAPI = {
  initiate: (courseId) => api.post(`/payments/initiate/${courseId}`),
  verify: (data) => api.post('/payments/verify', data),
  getMyPayments: () => api.get('/payments/my'),
};

export const upiAPI = {
  initiate: (courseId) => api.post(`/payments/upi/initiate/${courseId}`),
  submitProof: (paymentId, data) => api.post(`/payments/upi/submit-proof/${paymentId}`, data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  approve: (paymentId) => api.put(`/payments/upi/approve/${paymentId}`),
  getPending: () => api.get('/payments/upi/pending'),
};

export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  getUsers: (params) => api.get('/admin/users', { params }),
  toggleBlock: (id) => api.put(`/admin/users/${id}/block`),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  getPendingCourses: () => api.get('/admin/courses/pending'),
  approveCourse: (id) => api.put(`/admin/courses/${id}/approve`),
  rejectCourse: (id) => api.put(`/admin/courses/${id}/reject`),
  getCategories: () => api.get('/admin/categories'),
  createCategory: (data) => api.post('/admin/categories', data),
  deleteCategory: (id) => api.delete(`/admin/categories/${id}`),
  getLeaderboard: () => api.get('/admin/leaderboard'),
};

export const recommendationAPI = {
  get: () => api.get('/recommendations'),
};

export const aiAPI = {
  ask: (message) => api.post('/ai/ask', { message }),
};
