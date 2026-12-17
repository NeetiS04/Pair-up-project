const LoadingSpinner = ({ label = 'Loading...' }) => {
  return (
    <div className="spinner-wrap" role="status">
      <div className="spinner" />
      <span>{label}</span>
    </div>
  );
};

export default LoadingSpinner;
