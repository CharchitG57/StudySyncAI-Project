import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { StudentHome } from './StudentHome';
import { InstructorHome } from './InstructorHome';

export const HomePage: React.FC = () => {
  const { user } = useAuth();
  return user?.role === 'TEACHER' ? <InstructorHome /> : <StudentHome />;
};
