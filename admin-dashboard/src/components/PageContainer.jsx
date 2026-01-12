export default function PageContainer({ children, maxWidth = 1200 }) {
  return (
    <div className="page-container" style={{ maxWidth }}>
      {children}
    </div>
  );
}
