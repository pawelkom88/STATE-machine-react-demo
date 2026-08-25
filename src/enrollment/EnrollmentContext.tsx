import React, { useReducer } from 'react';
import type { ReactNode } from 'react';
import type { EnrollmentState } from './types';
import { initialEnrollmentState, enrollmentReducer } from './reducer';
import { EnrollmentContext } from './context';

export interface EnrollmentProviderProps {
  children: ReactNode;
  /**
   * Optional initial state override (Testing Seam / Dependency Injection).
   * Allows tests, storybooks, or previews to mount the application directly
   * at any specific step in the state machine (e.g. 'confirmation', 'enrolling', 'notEligible')
   * with pre-populated data, bypassing the need to step through prior wizard screens.
   */
  initialStateOverride?: EnrollmentState;
}

export const EnrollmentProvider: React.FC<EnrollmentProviderProps> = ({
  children,
  initialStateOverride,
}) => {
  // `initialStateOverride` serves as a testing seam:
  // - In production: undefined -> defaults to `initialEnrollmentState` ('courseLanding').
  // - In component/integration tests or storybooks: provides arbitrary state snapshots
  //   so you can test deep screens (like Confirmation or Error states) in complete isolation.
  const [state, dispatch] = useReducer(
    enrollmentReducer,
    initialStateOverride || initialEnrollmentState
  );

  return (
    <EnrollmentContext value={{ enrollmentState: state, dispatch }}>
      {children}
    </EnrollmentContext>
  );
};
