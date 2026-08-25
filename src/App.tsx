import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import './App.css';
import { EnrollmentProvider } from './enrollment/EnrollmentContext';
import { useEnrollment } from './enrollment/useEnrollment';
import type { EnrollmentStatus } from './enrollment/types';

import { CourseLanding } from './components/CourseLanding';
import { EnrollmentForm } from './components/EnrollmentForm';
import { CheckingEligibility } from './components/CheckingEligibility';
import { NotEligible } from './components/NotEligible';
import { EligibilityError } from './components/EligibilityError';
import { CourseOptions } from './components/CourseOptions';
import { Confirmation } from './components/Confirmation';
import { Enrolling } from './components/Enrolling';
import { EnrollmentError } from './components/EnrollmentError';
import { Success } from './components/Success';

// The Single Source of Truth Mapping: State -> URL
const STATUS_TO_PATH: Record<EnrollmentStatus, string> = {
  courseLanding: '/',
  enrollmentForm: '/enroll/form',
  checkingEligibility: '/enroll/form', // Stay on form URL while loading
  notEligible: '/enroll/not-eligible',
  eligibilityError: '/enroll/eligibility-error',
  courseOptions: '/enroll/options',
  confirmation: '/enroll/summary',
  enrolling: '/enroll/summary', // Stay on summary URL while processing
  enrollmentError: '/enroll/enrollment-error',
  enrolled: '/enroll/success',
};

// 1. The Sync Engine: Watches the Reducer and updates the URL
const StateRouterSync: React.FC = () => {
  const { enrollmentState, dispatch } = useEnrollment();
  const navigate = useNavigate();
  const location = useLocation();

  const expectedPath = STATUS_TO_PATH[enrollmentState.status];

  useEffect(() => {
    // If the reducer's state doesn't match the current URL, push the correct URL
    if (location.pathname !== expectedPath) {
      navigate(expectedPath);
    }
  }, [enrollmentState.status, expectedPath, navigate, location.pathname]);

  useEffect(() => {
    // Intercept browser back/forward buttons
    const handlePopState = () => {
      // If the user clicks back in the browser, the URL changes natively.
      // We catch this and tell the reducer to go back!
      dispatch({ type: 'previousStepRequested' });
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [dispatch]);

  return null; // This component has no UI, it just syncs
};

// 2. The Bouncer (Route Guard): Prevents users from manually typing illegal URLs
const GuardedRoute: React.FC<{
  allowedStatuses: EnrollmentStatus[];
  children: React.ReactNode;
}> = ({ allowedStatuses, children }) => {
  const { enrollmentState } = useEnrollment();

  if (!allowedStatuses.includes(enrollmentState.status)) {
    // Bouncer says NO! Redirect them to where the reducer says they actually are.
    return <Navigate to={STATUS_TO_PATH[enrollmentState.status]} replace />;
  }

  return <>{children}</>;
};

const FormStep: React.FC = () => {
  const { enrollmentState } = useEnrollment();
  return enrollmentState.status === 'checkingEligibility' ? <CheckingEligibility /> : <EnrollmentForm />;
};

const SummaryStep: React.FC = () => {
  const { enrollmentState } = useEnrollment();
  return enrollmentState.status === 'enrolling' ? <Enrolling /> : <Confirmation />;
};

const RouterApp: React.FC = () => {
  return (
    <BrowserRouter>
      <StateRouterSync />
      <Routes>
        <Route
          path="/"
          element={
            <GuardedRoute allowedStatuses={['courseLanding']}>
              <CourseLanding />
            </GuardedRoute>
          }
        />
        <Route
          path="/enroll/form"
          element={
            <GuardedRoute allowedStatuses={['enrollmentForm', 'checkingEligibility']}>
              <FormStep />
            </GuardedRoute>
          }
        />
        <Route
          path="/enroll/not-eligible"
          element={
            <GuardedRoute allowedStatuses={['notEligible']}>
              <NotEligible />
            </GuardedRoute>
          }
        />
        <Route
          path="/enroll/eligibility-error"
          element={
            <GuardedRoute allowedStatuses={['eligibilityError']}>
              <EligibilityError />
            </GuardedRoute>
          }
        />
        <Route
          path="/enroll/options"
          element={
            <GuardedRoute allowedStatuses={['courseOptions']}>
              <CourseOptions />
            </GuardedRoute>
          }
        />
        <Route
          path="/enroll/summary"
          element={
            <GuardedRoute allowedStatuses={['confirmation', 'enrolling']}>
              <SummaryStep />
            </GuardedRoute>
          }
        />
        <Route
          path="/enroll/enrollment-error"
          element={
            <GuardedRoute allowedStatuses={['enrollmentError']}>
              <EnrollmentError />
            </GuardedRoute>
          }
        />
        <Route
          path="/enroll/success"
          element={
            <GuardedRoute allowedStatuses={['enrolled']}>
              <Success />
            </GuardedRoute>
          }
        />
        {/* Catch all for 404s - throw them back to the start or current valid state */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export const App: React.FC = () => {
  return (
    <EnrollmentProvider>
      <main className="app-container">
        <RouterApp />
      </main>
    </EnrollmentProvider>
  );
};

export default App;
