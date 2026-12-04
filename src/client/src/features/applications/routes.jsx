import { ApplyPage } from './ApplyPage.jsx';
import { MyApplicationsPage } from './MyApplicationsPage.jsx';
import { ApplicationDetailPage } from './ApplicationDetailPage.jsx';
import { ReviewPage } from './ReviewPage.jsx';
import { OutcomesPage } from './OutcomesPage.jsx';

export default [
  {
    path: '/applicant/apply',
    role: 'applicant',
    label: 'Nộp hồ sơ ứng tuyển',
    component: ApplyPage
  },
  {
    path: '/applicant/applications',
    role: 'applicant',
    label: 'Hồ sơ của tôi',
    component: MyApplicationsPage
  },
  {
    path: '/applicant/applications/:id',
    role: 'applicant',
    component: ApplicationDetailPage
  },
  {
    path: '/executive/applications',
    role: 'executive',
    label: 'Duyệt hồ sơ',
    step: 'C7',
    component: ReviewPage
  },
  {
    path: '/executive/results',
    role: 'executive',
    label: 'Công bố kết quả',
    component: OutcomesPage
  }
];
