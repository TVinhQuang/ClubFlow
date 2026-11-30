import {InterviewsPage} from './InterviewsPage.jsx';
import {InterviewDetailPage} from './InterviewDetailPage.jsx';

export default [
  {
    path: '/interviewer/interviews',
    role: 'interviewer',
    label: 'Buổi phỏng vấn của tôi',
    component: InterviewsPage
  },
  {
    path: '/interviewer/interviews/:applicationId',
    role: 'interviewer',
    component: InterviewDetailPage
  }
];
