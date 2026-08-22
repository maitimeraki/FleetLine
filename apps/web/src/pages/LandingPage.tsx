import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthContext } from '../providers/AuthProvider'

export function LandingPage() {
  const navigate = useNavigate()
  const { user, loading } = useAuthContext()
  const [metrics, setMetrics] = useState({
    workflows: 0,
    coverage: 0,
    unauthorized: 0,
  })

  useEffect(() => {
    if (user && !loading) {
      navigate('/dashboard')
    }
  }, [user, loading, navigate])

  useEffect(() => {
    // Animate metrics on load
    const animateValue = (
      start: number,
      end: number,
      duration: number,
      key: keyof typeof metrics
    ) => {
      const increment = (end - start) / (duration / 16)
      let current = start

      const timer = setInterval(() => {
        current += increment
        if (current >= end) {
          current = end
          clearInterval(timer)
        }
        setMetrics((prev) => ({
          ...prev,
          [key]: Math.floor(current),
        }))
      }, 16)

      return () => clearInterval(timer)
    }

    animateValue(0, 247, 2000, 'workflows')
    animateValue(0, 100, 2000, 'coverage')
    animateValue(0, 0, 2000, 'unauthorized')
  }, [])

  const handleGetStarted = () => {
    navigate('/login')
  }

  if (loading) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <p>Loading...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 text-white overflow-hidden">
      {/* Navigation */}
      <nav className="border-b border-gray-800 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-cyan-500 rounded-lg flex items-center justify-center font-bold text-sm">
              R
            </div>
            <span className="text-xl font-bold tracking-tight">Relay</span>
          </div>
          <button
            onClick={handleGetStarted}
            className="px-4 py-2 text-sm font-medium text-cyan-400 hover:text-cyan-300 transition-colors"
          >
            Sign In
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative px-6 py-20 md:py-28 overflow-hidden">
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-20 left-10 w-72 h-72 bg-cyan-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" />
          <div className="absolute bottom-20 right-10 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" />
        </div>

        <div className="relative max-w-4xl mx-auto text-center">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight tracking-tight">
            Your Workflows.{' '}
            <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
              Governed.
            </span>{' '}
            Audited.
            <br />
            Safe.
          </h1>

          <p className="text-xl text-gray-400 mb-12 max-w-2xl mx-auto">
            Connect the workflows you already have, expose them through one safe interface, and
            know exactly who ran what, with which permissions, and what happened.
          </p>

          {/* Live Metrics */}
          <div className="grid grid-cols-3 gap-4 mb-12 max-w-2xl mx-auto">
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
              <div className="text-3xl font-bold text-cyan-400">{metrics.workflows}</div>
              <div className="text-xs text-gray-500 uppercase tracking-widest mt-2">
                Active Workflows
              </div>
            </div>
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
              <div className="text-3xl font-bold text-green-400">{metrics.coverage}%</div>
              <div className="text-xs text-gray-500 uppercase tracking-widest mt-2">
                Audit Coverage
              </div>
            </div>
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
              <div className="text-3xl font-bold text-cyan-400">{metrics.unauthorized}</div>
              <div className="text-xs text-gray-500 uppercase tracking-widest mt-2">
                Unauthorized Calls
              </div>
            </div>
          </div>

          <button
            onClick={handleGetStarted}
            className="inline-block px-8 py-3 bg-cyan-500 hover:bg-cyan-600 text-gray-950 font-bold rounded-lg transition-all transform hover:scale-105 active:scale-95"
          >
            Start Free
          </button>

          <p className="text-sm text-gray-600 mt-6">No credit card required. 14-day free trial.</p>
        </div>
      </section>

      {/* Problem Section */}
      <section className="relative px-6 py-20 border-t border-gray-800">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-4xl font-bold mb-6 tracking-tight">Workflows Hidden Across Systems</h2>
            <div className="space-y-4 text-gray-400">
              <div className="flex gap-3">
                <div className="w-1 bg-cyan-500 flex-shrink-0" />
                <p>n8n scattered across 3 isolated instances</p>
              </div>
              <div className="flex gap-3">
                <div className="w-1 bg-cyan-500 flex-shrink-0" />
                <p>HTTP webhooks embedded in Slack bots and internal tools</p>
              </div>
              <div className="flex gap-3">
                <div className="w-1 bg-cyan-500 flex-shrink-0" />
                <p>Lambda functions running in AWS with no central visibility</p>
              </div>
              <div className="flex gap-3">
                <div className="w-1 bg-cyan-500 flex-shrink-0" />
                <p>Nobody knows who ran what, when, or why</p>
              </div>
            </div>
          </div>

          {/* Scattered Systems Diagram */}
          <div className="relative h-80">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-full h-full relative">
                {/* n8n box */}
                <div className="absolute top-0 left-0 w-24 h-24 border border-gray-700 rounded-lg bg-gray-900 flex items-center justify-center text-xs font-mono text-gray-500">
                  n8n
                </div>

                {/* HTTP box */}
                <div className="absolute top-0 right-0 w-24 h-24 border border-gray-700 rounded-lg bg-gray-900 flex items-center justify-center text-xs font-mono text-gray-500">
                  HTTP
                </div>

                {/* Lambda box */}
                <div className="absolute bottom-0 left-1/3 w-24 h-24 border border-gray-700 rounded-lg bg-gray-900 flex items-center justify-center text-xs font-mono text-gray-500">
                  Lambda
                </div>

                {/* Question mark center */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-4xl text-gray-700 font-bold">?</div>
                </div>

                {/* Scattered lines */}
                <svg className="absolute inset-0 w-full h-full" style={{ pointerEvents: 'none' }}>
                  <line
                    x1="48"
                    y1="96"
                    x2="120"
                    y2="160"
                    stroke="#4b5563"
                    strokeWidth="1"
                    strokeDasharray="4"
                  />
                  <line
                    x1="232"
                    y1="96"
                    x2="160"
                    y2="160"
                    stroke="#4b5563"
                    strokeWidth="1"
                    strokeDasharray="4"
                  />
                  <line
                    x1="140"
                    y1="240"
                    x2="140"
                    y2="160"
                    stroke="#4b5563"
                    strokeWidth="1"
                    strokeDasharray="4"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Solution Section */}
      <section className="relative px-6 py-20 border-t border-gray-800">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          {/* Solution Diagram */}
          <div className="relative h-80 order-2 md:order-1">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-full h-full relative">
                {/* System boxes */}
                <div className="absolute top-8 left-0 w-20 h-16 border border-gray-700 rounded-lg bg-gray-900 flex items-center justify-center text-xs font-mono text-gray-500">
                  n8n
                </div>
                <div className="absolute top-8 right-0 w-20 h-16 border border-gray-700 rounded-lg bg-gray-900 flex items-center justify-center text-xs font-mono text-gray-500">
                  HTTP
                </div>

                {/* Relay center */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-32 h-20 border-2 border-cyan-500 rounded-lg bg-cyan-500 bg-opacity-10 flex items-center justify-center font-mono font-bold text-cyan-400">
                    RELAY
                  </div>
                </div>

                {/* Output boxes */}
                <div className="absolute bottom-0 left-1/4 w-24 h-16 border border-green-700 rounded-lg bg-green-900 bg-opacity-20 flex items-center justify-center text-xs font-mono text-green-400">
                  Audit
                </div>
                <div className="absolute bottom-0 right-1/4 w-24 h-16 border border-blue-700 rounded-lg bg-blue-900 bg-opacity-20 flex items-center justify-center text-xs font-mono text-blue-400">
                  Policy
                </div>

                {/* Flow lines */}
                <svg className="absolute inset-0 w-full h-full" style={{ pointerEvents: 'none' }}>
                  {/* Left in arrow */}
                  <path
                    d="M 20 56 Q 80 56 128 80"
                    stroke="#00d9ff"
                    strokeWidth="2"
                    fill="none"
                    markerEnd="url(#arrowhead)"
                  />
                  {/* Right in arrow */}
                  <path
                    d="M 260 56 Q 200 56 192 80"
                    stroke="#00d9ff"
                    strokeWidth="2"
                    fill="none"
                    markerEnd="url(#arrowhead)"
                  />
                  {/* Left out arrow */}
                  <path
                    d="M 128 100 Q 100 140 88 180"
                    stroke="#10b981"
                    strokeWidth="2"
                    fill="none"
                    markerEnd="url(#arrowhead-green)"
                  />
                  {/* Right out arrow */}
                  <path
                    d="M 192 100 Q 220 140 232 180"
                    stroke="#3b82f6"
                    strokeWidth="2"
                    fill="none"
                    markerEnd="url(#arrowhead-blue)"
                  />
                  <defs>
                    <marker
                      id="arrowhead"
                      markerWidth="10"
                      markerHeight="10"
                      refX="9"
                      refY="3"
                      orient="auto"
                    >
                      <polygon points="0 0, 10 3, 0 6" fill="#00d9ff" />
                    </marker>
                    <marker
                      id="arrowhead-green"
                      markerWidth="10"
                      markerHeight="10"
                      refX="9"
                      refY="3"
                      orient="auto"
                    >
                      <polygon points="0 0, 10 3, 0 6" fill="#10b981" />
                    </marker>
                    <marker
                      id="arrowhead-blue"
                      markerWidth="10"
                      markerHeight="10"
                      refX="9"
                      refY="3"
                      orient="auto"
                    >
                      <polygon points="0 0, 10 3, 0 6" fill="#3b82f6" />
                    </marker>
                  </defs>
                </svg>
              </div>
            </div>
          </div>

          <div className="order-1 md:order-2">
            <h2 className="text-4xl font-bold mb-6 tracking-tight">One Governed Endpoint</h2>
            <div className="space-y-4 text-gray-400">
              <div className="flex gap-3">
                <div className="w-1 bg-cyan-500 flex-shrink-0" />
                <p>Connect any workflow—n8n, HTTP webhooks, Lambda functions</p>
              </div>
              <div className="flex gap-3">
                <div className="w-1 bg-cyan-500 flex-shrink-0" />
                <p>Enforce who can run what through role-based policies</p>
              </div>
              <div className="flex gap-3">
                <div className="w-1 bg-cyan-500 flex-shrink-0" />
                <p>Track every invocation in an immutable audit log</p>
              </div>
              <div className="flex gap-3">
                <div className="w-1 bg-cyan-500 flex-shrink-0" />
                <p>Add approval gates for sensitive operations</p>
              </div>
              <div className="flex gap-3">
                <div className="w-1 bg-cyan-500 flex-shrink-0" />
                <p>Export compliance reports for auditors</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Use Cases Section */}
      <section className="relative px-6 py-20 border-t border-gray-800">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold mb-16 text-center tracking-tight">Three Ways Relay Works</h2>

          <div className="space-y-12">
            {/* Use Case 1 */}
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div>
                <h3 className="text-2xl font-bold mb-4 tracking-tight">
                  AI Agents Need Safe Workflow Access
                </h3>
                <p className="text-gray-400 mb-4">
                  Your coding agent needs to invoke a production workflow. How do you keep it safe?
                </p>
                <div className="bg-gray-900 border border-gray-800 rounded-lg p-4 font-mono text-sm mb-4">
                  <div className="text-cyan-400">
                    POST /v1/capabilities/send-email:run
                  </div>
                  <div className="text-gray-500 mt-2">
                    Authorization: Bearer agent-key-xyz
                  </div>
                </div>
                <div className="space-y-2 text-gray-400 text-sm">
                  <div className="flex gap-2">
                    <span className="text-green-400">✓</span>
                    <span>Agent has explicit, scoped permissions</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-green-400">✓</span>
                    <span>Every call is logged with context</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-green-400">✓</span>
                    <span>Approval gates prevent misuse</span>
                  </div>
                </div>
              </div>
              <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-gray-800 rounded-lg p-8 h-64 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-5xl mb-4">🤖</div>
                  <p className="text-gray-500 text-sm">Agent safely invokes workflow</p>
                </div>
              </div>
            </div>

            {/* Use Case 2 */}
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-gray-800 rounded-lg p-8 h-64 flex items-center justify-center order-2 md:order-1">
                <div className="text-center">
                  <div className="text-5xl mb-4">📋</div>
                  <p className="text-gray-500 text-sm">Complete audit trail in seconds</p>
                </div>
              </div>
              <div className="order-1 md:order-2">
                <h3 className="text-2xl font-bold mb-4 tracking-tight">Compliance: Who Ran What?</h3>
                <p className="text-gray-400 mb-4">
                  Your auditors need proof of control. Relay gives you an immutable record.
                </p>
                <div className="bg-gray-900 border border-gray-800 rounded-lg p-4 font-mono text-sm mb-4 max-h-32 overflow-hidden">
                  <div className="text-gray-400 text-xs">
                    <div>caller: alice@company.com</div>
                    <div>capability: deploy-service</div>
                    <div>status: approved → running → succeeded</div>
                    <div>duration: 45s</div>
                    <div>correlation_id: corr_abc123</div>
                  </div>
                </div>
                <div className="space-y-2 text-gray-400 text-sm">
                  <div className="flex gap-2">
                    <span className="text-green-400">✓</span>
                    <span>3-click access to complete call history</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-green-400">✓</span>
                    <span>Export logs for auditors</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-green-400">✓</span>
                    <span>Redaction rules hide secrets automatically</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Use Case 3 */}
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div>
                <h3 className="text-2xl font-bold mb-4 tracking-tight">
                  Safely Expose Internal Tools
                </h3>
                <p className="text-gray-400 mb-4">
                  Developers request, ops approve. Every step is audited.
                </p>
                <div className="bg-gray-900 border border-gray-800 rounded-lg p-4 mb-4">
                  <div className="text-sm text-gray-400">
                    <div className="flex justify-between items-center mb-2">
                      <span>Pending Approvals</span>
                      <span className="text-cyan-400 font-bold">3</span>
                    </div>
                    <div className="space-y-2 text-xs">
                      <div className="bg-gray-800 rounded px-2 py-1">
                        Bob requested: backup-database
                      </div>
                      <div className="bg-gray-800 rounded px-2 py-1">
                        Carol requested: cancel-payment
                      </div>
                    </div>
                  </div>
                </div>
                <div className="space-y-2 text-gray-400 text-sm">
                  <div className="flex gap-2">
                    <span className="text-green-400">✓</span>
                    <span>Developers request with no prod access</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-green-400">✓</span>
                    <span>Ops team approves in one place</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-green-400">✓</span>
                    <span>Audit trail proves authorization</span>
                  </div>
                </div>
              </div>
              <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-gray-800 rounded-lg p-8 h-64 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-5xl mb-4">✅</div>
                  <p className="text-gray-500 text-sm">Approval gates for sensitive ops</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Footer */}
      <section className="relative px-6 py-20 border-t border-gray-800">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-6 tracking-tight">
            Start Governing Your Workflows
          </h2>
          <p className="text-gray-400 mb-10">
            Connect your existing workflows in minutes. Govern, audit, and scale with confidence.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={handleGetStarted}
              className="px-8 py-3 bg-cyan-500 hover:bg-cyan-600 text-gray-950 font-bold rounded-lg transition-all transform hover:scale-105 active:scale-95"
            >
              Sign Up Free
            </button>
            <button className="px-8 py-3 border border-gray-700 hover:border-gray-500 text-gray-300 font-bold rounded-lg transition-colors">
              View Docs
            </button>
          </div>

          <p className="text-sm text-gray-600 mt-8">
            No credit card required. 14-day free trial. Deploy in your own VPC.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-800 px-6 py-12">
        <div className="max-w-6xl mx-auto text-center text-gray-500 text-sm">
          <p>© 2025 Relay. Govern your workflows.</p>
        </div>
      </footer>
    </div>
  )
}
