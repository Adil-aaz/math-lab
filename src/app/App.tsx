import { Component, type ReactNode } from 'react'
import { BrowserRouter, HashRouter } from 'react-router'
import { ProgressProvider } from '../progress/useProgress'
import { Router } from './router'

class ErrorBoundary extends Component<{ children: ReactNode }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    if (this.state.failed)
      return (
        <main className="fallback">
          <h1>Страница не открылась</h1>
          <p>Попробуйте ещё раз или вернитесь на главную страницу.</p>
          <a className="primary" href={Routing === HashRouter ? location.pathname + '#/' : '/'}>
            На главную
          </a>
        </main>
      )
    return this.props.children
  }
}
const Routing =
  location.protocol === 'file:' || document.documentElement.hasAttribute('data-portable')
    ? HashRouter
    : BrowserRouter
export function App() {
  return (
    <ErrorBoundary>
      <Routing>
        <ProgressProvider>
          <Router />
        </ProgressProvider>
      </Routing>
    </ErrorBoundary>
  )
}
