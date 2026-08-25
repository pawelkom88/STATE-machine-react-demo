import React from 'react';
import './App.css';
import { EnrollmentProvider } from './enrollment/EnrollmentContext';
import { useEnrollment } from './enrollment/useEnrollment';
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

const FlowOrchestrator: React.FC = () => {
  const { state } = useEnrollment();

  switch (state.status) {
    case 'courseLanding':
      return <CourseLanding />;

    case 'enrollmentForm':
      return <EnrollmentForm />;

    case 'checkingEligibility':
      return <CheckingEligibility />;

    case 'notEligible':
      return <NotEligible />;

    case 'eligibilityError':
      return <EligibilityError />;

    case 'courseOptions':
      return <CourseOptions />;

    case 'confirmation':
      return <Confirmation />;

    case 'enrolling':
      return <Enrolling />;

    case 'enrollmentError':
      return <EnrollmentError />;

    case 'enrolled':
      return <Success />;

    default:
      return null;
  }
};

export const App: React.FC = () => {
  return (
    <EnrollmentProvider>
      <main className="app-container">
        <FlowOrchestrator />
      </main>
    </EnrollmentProvider>
  );
};

export default App;
