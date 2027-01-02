import React, { lazy } from 'react';
import { Route, Navigate } from 'react-router-dom';
import { renderProtected } from './routeUtils';

const ReviewSubmission = lazy(() => import('../../features/admin/pages/ReviewSubmission'));
const Review = lazy(() => import('../../features/admin/pages/Review'));
const AdminReadingSubmissions = lazy(() => import('../../features/admin/pages/AdminReadingSubmissions'));
const AdminListeningSubmissions = lazy(() => import('../../features/admin/pages/AdminListeningSubmissions'));
const AdminWritingSubmissions = lazy(() => import('../../features/admin/pages/AdminWritingSubmissions'));
const TeacherPermissionsPage = lazy(() => import('../../features/admin/pages/TeacherPermissionsPage'));
const AdminUserManagement = lazy(() => import('../../features/admin/pages/AdminUserManagement'));
const StudentPasswordResetPage = lazy(() => import('../../features/admin/pages/StudentPasswordResetPage'));
const AdminDisplaySettingsPage = lazy(() => import('../../features/admin/pages/AdminDisplaySettingsPage'));
const AdminRuntimeSyncMetricsPage = lazy(() => import('../../features/admin/pages/AdminRuntimeSyncMetricsPage'));
const GatewaySubmissionsPage = lazy(() => import('../../features/gateway/pages/GatewaySubmissionsPage'));
const UserProfilePage = lazy(() => import('../../features/auth/pages/UserProfilePage'));
const TaAssessmentResultsPage = lazy(() => import('../../features/admin/pages/TaAssessmentResultsPage'));
const ShadowingPage = lazy(() => import('../../domains/shadowing/ShadowingPage'));

export const buildAdminRoutes = () => [
  <Route key="review-submission" path="/review/:id" element={renderProtected('teacher', <ReviewSubmission />)} />,
  <Route key="review" path="/review" element={renderProtected('teacher', <Review />)} />,
  <Route key="admin-reading-submissions" path="/admin/reading-submissions" element={renderProtected('teacher', <AdminReadingSubmissions />)} />,
  <Route key="admin-listening-submissions" path="/admin/listening-submissions" element={renderProtected('teacher', <AdminListeningSubmissions />)} />,
  <Route key="admin-writing-submissions" path="/admin/writing-submissions" element={renderProtected('teacher', <AdminWritingSubmissions />)} />,
  <Route key="admin-gateway-submissions" path="/admin/gateway-submissions" element={renderProtected('teacher', <GatewaySubmissionsPage />)} />,
  <Route key="admin-ta-assessment-results" path="/admin/ta-assessment-results" element={renderProtected('teacher', <TaAssessmentResultsPage />)} />,
  <Route key="admin-ta-assessment-attempt" path="/admin/ta-assessment-results/:attemptId" element={renderProtected('teacher', <TaAssessmentResultsPage />)} />,
  <Route key="admin-root" path="/admin" element={renderProtected('teacher', <Navigate to="/admin/writing-submissions" replace />)} />,
  <Route key="admin-display-settings" path="/admin/display-settings" element={renderProtected('teacher', <AdminDisplaySettingsPage />)} />,
  <Route key="admin-student-passwords" path="/admin/student-passwords" element={renderProtected('teacher', <StudentPasswordResetPage />)} />,
  <Route key="admin-exam-levels-legacy" path="/admin/exam-levels" element={renderProtected('teacher', <Navigate to="/admin/prepare" replace />)} />,
  <Route key="admin-runtime-sync-metrics" path="/admin/runtime-sync-metrics" element={renderProtected('admin', <AdminRuntimeSyncMetricsPage />)} />,
  <Route key="admin-teacher-permissions" path="/admin/teacher-permissions" element={renderProtected('admin', <TeacherPermissionsPage />)} />,
  <Route key="admin-user-profile" path="/admin/users/:userId/profile" element={renderProtected('admin', <UserProfilePage />)} />,
  <Route key="admin-shadowing" path="/admin/shadowing" element={renderProtected('admin', <ShadowingPage />)} />,
  <Route key="admin-shadowing-book" path="/admin/shadowing/book/:book" element={renderProtected('admin', <ShadowingPage />)} />,
  <Route key="admin-shadowing-unit" path="/admin/shadowing/book/:book/unit/:unit" element={renderProtected('admin', <ShadowingPage />)} />,
  <Route key="admin-shadowing-lesson" path="/admin/shadowing/lesson/:lessonId" element={renderProtected('admin', <ShadowingPage />)} />,
  <Route key="admin-shadowing-track" path="/admin/shadowing/track/:trackId" element={renderProtected('admin', <ShadowingPage />)} />,
  <Route key="admin-users" path="/admin/users" element={renderProtected('admin', <AdminUserManagement />)} />,
];