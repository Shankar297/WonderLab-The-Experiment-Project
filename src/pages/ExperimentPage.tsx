import React, { Suspense } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { experimentRegistry } from '../experiments/registry';
import experimentsData from '../data/experiments.json';
import { LoadingOverlay } from '../components/shell/LoadingOverlay';
import { ErrorBoundary } from '../components/shell/ErrorBoundary';
import { CustomCursor } from '../components/cursor/CustomCursor';
import { ExperimentMetadata } from '../types/experiment';

export const ExperimentPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  if (!id) return <Navigate to="/" replace />;

  const metadata = (experimentsData as ExperimentMetadata[]).find((e) => e.id === id);
  const ExperimentComponent = experimentRegistry[id];

  if (!metadata || !ExperimentComponent) {
    return <Navigate to="/404" replace />;
  }

  return (
    <ErrorBoundary>
      <CustomCursor />
      <Suspense fallback={<LoadingOverlay message={`Preparing ${metadata.title}...`} />}>
        <ExperimentComponent />
      </Suspense>
    </ErrorBoundary>
  );
};

export default ExperimentPage;
