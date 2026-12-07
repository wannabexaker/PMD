import { Link } from 'react-router-dom'
import { Logo } from './Logo'

const FEATURES = [
  { title: 'Workspaces', text: 'Separate spaces for separate groups, each with its own members, teams and roles.' },
  { title: 'Projects', text: 'Track the status of every project and follow progress from one dashboard.' },
  { title: 'Assignments', text: 'See who works on what, and assign people to projects.' },
  { title: 'Comments and history', text: 'Discuss a project where it lives, with an audit log of what changed.' },
]

/**
 * The public home page at "/". Google's OAuth branding review reads it: it has to say what the
 * app does and why it uses Google sign-in, and link to the Privacy Policy, without a login.
 */
export function LandingPage() {
  return (
    <section className="panel landing">
      <div className="landing-intro">
        <span className="panel-logo landing-logo">
          <Logo size={40} showText={false} />
        </span>
        <h1>PMD</h1>
        <p className="landing-tagline">Project Management Dashboard</p>
        <p className="muted">
          PMD is a web app for managing projects as a team. Its purpose is to keep in one place who is in the team,
          what everyone is working on, and how far along each project is.
        </p>
        <div className="landing-actions">
          <Link className="btn btn-primary" to="/login">
            Sign in
          </Link>
          <Link className="btn btn-secondary" to="/register">
            Create an account
          </Link>
        </div>
      </div>
      <ul className="landing-features">
        {FEATURES.map((feature) => (
          <li key={feature.title}>
            <h2>{feature.title}</h2>
            <p className="muted">{feature.text}</p>
          </li>
        ))}
      </ul>
      <p className="muted landing-google">
        You can sign in with an email and password or with Google. With Google, PMD uses your name and email address
        only to create your account and sign you in.
      </p>
      <footer className="landing-footer">
        <Link to="/privacy">Privacy Policy</Link>
        <Link to="/terms">Terms of Use</Link>
      </footer>
    </section>
  )
}
