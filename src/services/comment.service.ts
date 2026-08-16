import { getDemoComments, writeDemoComments } from './mockData';

export const CommentService = {
  async createComment(videoId: string, content: string) {
    const now = new Date().toISOString();
    const next = {
      id: `comment-${Date.now()}`,
      videoId,
      content,
      createdAt: now,
      updatedAt: now,
      student: { id: 'student-demo-1', name: 'Student', lastname: 'Demo' },
      replies: [],
    };

    const comments = getDemoComments();
    comments.unshift(next as any);
    writeDemoComments(comments as any);
    return next;
  },

  async getVideoComments(videoId: string) {
    return getDemoComments().filter((comment) => comment.videoId === videoId) as any;
  },

  async updateComment(commentId: string, content: string) {
    const comments = getDemoComments().map((comment) =>
      comment.id === commentId ? { ...comment, content, updatedAt: new Date().toISOString() } : comment,
    );
    writeDemoComments(comments as any);
    return comments.find((comment) => comment.id === commentId);
  },

  async deleteComment(commentId: string) {
    const comments = getDemoComments().filter((comment) => comment.id !== commentId);
    writeDemoComments(comments as any);
  },

  async deleteCommentAsTeacher(commentId: string) {
    this.deleteComment(commentId);
  },

  async addTeacherReply(commentId: string, content: string) {
    const comments = getDemoComments().map((comment) => {
      if (comment.id !== commentId) return comment;
      return {
        ...comment,
        replies: [
          ...(comment.replies || []),
          {
            id: `reply-${Date.now()}`,
            content,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            teacher: { id: 'teacher-demo-1', name: 'Admin', lastname: 'Demo' },
          },
        ],
      };
    });
    writeDemoComments(comments as any);
    return comments.find((comment) => comment.id === commentId);
  },

  async addStudentReply(commentId: string, content: string) {
    const comments = getDemoComments().map((comment) => {
      if (comment.id !== commentId) return comment;
      return {
        ...comment,
        replies: [
          ...(comment.replies || []),
          {
            id: `reply-${Date.now()}`,
            content,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            student: { id: 'student-demo-1', name: 'Student', lastname: 'Demo' },
          },
        ],
      };
    });
    writeDemoComments(comments as any);
    return comments.find((comment) => comment.id === commentId);
  },

  async addReply(commentId: string, content: string, role: 'teacher' | 'student' = 'teacher') {
    return role === 'student' ? this.addStudentReply(commentId, content) : this.addTeacherReply(commentId, content);
  },

  async deleteTeacherReply(replyId: string) {
    const comments = getDemoComments().map((comment) => ({
      ...comment,
      replies: (comment.replies || []).filter((reply) => reply.id !== replyId),
    }));
    writeDemoComments(comments);
  },

  async deleteStudentReply(replyId: string) {
    this.deleteTeacherReply(replyId);
  },

  async deleteReply(replyId: string, role: 'teacher' | 'student' = 'teacher') {
    return role === 'student' ? this.deleteStudentReply(replyId) : this.deleteTeacherReply(replyId);
  },
};
