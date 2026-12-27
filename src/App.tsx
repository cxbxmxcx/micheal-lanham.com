import { Routes, Route } from 'react-router'
import Layout from './components/Layout'
import Home from './pages/Home'
import Research from './pages/Research'
import './research.css'
import './filmmaking.css'
import './cinema.css'
import Films from './pages/Films'
import BookLibrary from './pages/BookLibrary'
import BookDetail from './pages/BookDetail'
import CourseLibrary from './pages/CourseLibrary'
import CourseDetail from './pages/CourseDetail'
import LessonPage from './pages/LessonPage'
import ToolDesk from './pages/ToolDesk'
import { TOOL_DESK } from './data/tool-desk'
import WorkOverview from './pages/WorkOverview'
import ServiceDetail from './pages/ServiceDetail'
import DemoLibrary from './pages/DemoLibrary'
import DemoDetail from './pages/DemoDetail'
import NotFound from './pages/NotFound'

export default function App() {
  return <Layout><Routes>
    <Route path="/" element={<Home />} />
    <Route path="/research/" element={<Research />} />
    <Route path="/films/" element={<Films />} />
    <Route path="/books/" element={<BookLibrary />} />
    <Route path="/books/:slug/" element={<BookDetail />} />
    <Route path="/courses/" element={<CourseLibrary />} />
    <Route path={TOOL_DESK.path} element={<ToolDesk />} />
    <Route path="/courses/:slug/" element={<CourseDetail />} />
    <Route path="/courses/:slug/:lesson/" element={<LessonPage />} />
    <Route path="/work/" element={<WorkOverview />} />
    <Route path="/work/:slug/" element={<ServiceDetail />} />
    <Route path="/demos/" element={<DemoLibrary />} />
    <Route path="/demos/:slug/" element={<DemoDetail />} />
    <Route path="*" element={<NotFound />} />
  </Routes></Layout>
}
