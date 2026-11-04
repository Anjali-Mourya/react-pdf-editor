
import PdfEditor from "./pages/PdfEditor";
import AuthGuard from "./AuthGuard";

function App() {
  return (
    <AuthGuard>
      <PdfEditor />
    </AuthGuard>
  );
}

export default App;
