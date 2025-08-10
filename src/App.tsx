import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import { Box } from "@mui/material";
import { Suspense, lazy } from "react";

// Lazy imports (split each page into its own chunk)
const CreateForm = lazy(() => import("./pages/CreateForm"));
const PreviewForm = lazy(() => import("./pages/PreviewForm"));
const MyForms = lazy(() => import("./pages/MyForms"));

export default function App() {
  return (
    <Box sx={{ maxWidth: 900, margin: "auto", p: 3 }}>
      <BrowserRouter>
        <nav style={{ padding: "1rem" }}>
          <Link to="/create">Create</Link> |{" "}
          <Link to="/preview">Preview</Link> |{" "}
          <Link to="/myforms">My Forms</Link>
        </nav>

        {/* Suspense fallback shows while chunks load */}
        <Suspense fallback={<div>Loading...</div>}>
          <Routes>
            <Route path="/create" element={<CreateForm />} />
            <Route path="/preview" element={<PreviewForm />} />
            <Route path="/myforms" element={<MyForms />} />
            <Route index element={<CreateForm />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </Box>
  );
}
