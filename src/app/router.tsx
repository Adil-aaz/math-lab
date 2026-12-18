import { World } from '../world/World'
import { RootLesson } from '../roots/Lesson'
import { Exam } from '../exam/Exam'
import { Course } from '../course/Course'
import { Diagnostics } from '../diagnostics/Diagnostics'
import { Lesson } from '../quadratics/Lesson'
import { Practice } from '../practice/Practice'
import { Program } from '../program/Program'
import { currentEdition, mapPath } from '../curriculum/ent'
import { Link, Routes, Route, Navigate } from 'react-router'
import { ArchivePage } from '../dashboard/DashboardPage'
import { LearningWorkspace } from '../learning/LearningWorkspace'
import { Workspace } from '../workspace/Workspace'
import { ProgressPage } from '../progress/ProgressPage'
import { SettingsPage } from '../settings/SettingsPage'
import { ReferencePage } from '../reference/ReferencePage'
import { AppLayout, ToolsPage } from './AppLayout'

export function Router() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Program />} />
        <Route path="lesson/square-root/:step?" element={<RootLesson />} />
        <Route path="world/:station?" element={<World />} />
        <Route path="tools" element={<ToolsPage />} />
        <Route path="program" element={<Navigate replace to={mapPath(currentEdition)} />} />
        <Route path="program/:revision" element={<Program />} />
        <Route path="program/:revision/section/:sectionId" element={<Program />} />
        <Route path="program/:revision/topic/:topicId" element={<Program />} />
        <Route path="lesson/course/:topic/:skill?/:step?" element={<Course />} />
        <Route path="lesson/quadratics/:step?" element={<Lesson />} />
        <Route path="exam/:runId?" element={<Exam />} />
        <Route path="practice/:id?" element={<Practice />} />
        <Route path="diagnostics/:step?" element={<Diagnostics />} />
        <Route path="diagnostics/topic/:topic" element={<Diagnostics />} />
        <Route path="archive" element={<ArchivePage />} />
        <Route path="lab/:sheetId" element={<Workspace />} />
        <Route path="modules" element={<ArchivePage />} />
        <Route path="learn/:lessonId?" element={<LearningWorkspace />} />
        <Route path="progress" element={<ProgressPage />} />
        <Route path="reference" element={<ReferencePage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route
          path="*"
          element={
            <div className="fallback">
              <h1>Страница не найдена</h1>
              <Link className="text-link" to="/">
                К подготовке
              </Link>
            </div>
          }
        />
      </Route>
    </Routes>
  )
}
