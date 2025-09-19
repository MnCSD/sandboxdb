'use client';

import { useState } from 'react';
import { DashboardLayout } from '@/components/dashboard-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Book,
  Terminal,
  Code,
  Database,
  Zap,
  Copy,
  ExternalLink,
  ArrowRight,
  Settings,
  Users,
  Shield,
  Play,
  Command,
} from 'lucide-react';

export default function DocsPage() {
  const [activeSection, setActiveSection] = useState('overview');

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const sections = [
    { id: 'overview', title: 'Overview', icon: Book },
    { id: 'quickstart', title: 'Quick Start', icon: Zap },
    { id: 'cli', title: 'CLI Reference', icon: Terminal },
    { id: 'examples', title: 'Examples', icon: Code },
  ];

  return (
    <DashboardLayout>
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <div className="w-64 bg-gray-50 border-r border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Documentation</h2>
          <nav className="space-y-2">
            {sections.map((section) => {
              const Icon = section.icon;
              return (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`w-full text-left px-3 py-2 rounded-lg transition-colors flex items-center space-x-2 ${
                    activeSection === section.id
                      ? 'bg-primary text-white'
                      : 'text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{section.title}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-8 max-w-4xl">
          {activeSection === 'overview' && (
            <div className="space-y-8">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-4">SandboxDB Documentation</h1>
                <p className="text-lg text-gray-600 mb-8">
                  Safely extract and share database snapshots with automatic PII masking and team collaboration.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <div className="flex items-center space-x-2">
                      <Database className="h-5 w-5 text-blue-600" />
                      <CardTitle>Database Sources</CardTitle>
                    </div>
                    <CardDescription>
                      Connect to PostgreSQL and MySQL databases securely
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600">
                      Add your production databases with read-only access to safely extract data subsets.
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <div className="flex items-center space-x-2">
                      <Shield className="h-5 w-5 text-green-600" />
                      <CardTitle>Data Safety</CardTitle>
                    </div>
                    <CardDescription>
                      Automatic PII detection and masking
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600">
                      Sensitive data is automatically detected and masked before sharing with your team.
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <div className="flex items-center space-x-2">
                      <Terminal className="h-5 w-5 text-purple-600" />
                      <CardTitle>CLI Interface</CardTitle>
                    </div>
                    <CardDescription>
                      Powerful command-line tools for automation
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600">
                      Use our CLI for scripting, CI/CD integration, and advanced operations.
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <div className="flex items-center space-x-2">
                      <Users className="h-5 w-5 text-orange-600" />
                      <CardTitle>Team Sharing</CardTitle>
                    </div>
                    <CardDescription>
                      Collaborate safely with sandbox environments
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600">
                      Share sanitized data snapshots with developers and QA teams.
                    </p>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>How It Works</CardTitle>
                  <CardDescription>The SandboxDB workflow</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-start space-x-3">
                      <span className="flex items-center justify-center w-6 h-6 bg-blue-100 text-blue-600 rounded-full text-sm font-semibold">1</span>
                      <div>
                        <h4 className="font-medium">Connect</h4>
                        <p className="text-sm text-gray-600">Securely connect to your database with read-only credentials</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <span className="flex items-center justify-center w-6 h-6 bg-green-100 text-green-600 rounded-full text-sm font-semibold">2</span>
                      <div>
                        <h4 className="font-medium">Analyze</h4>
                        <p className="text-sm text-gray-600">SandboxDB analyzes your schema and identifies relationships</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <span className="flex items-center justify-center w-6 h-6 bg-purple-100 text-purple-600 rounded-full text-sm font-semibold">3</span>
                      <div>
                        <h4 className="font-medium">Extract</h4>
                        <p className="text-sm text-gray-600">Create data slices with automatic PII masking and referential integrity</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <span className="flex items-center justify-center w-6 h-6 bg-orange-100 text-orange-600 rounded-full text-sm font-semibold">4</span>
                      <div>
                        <h4 className="font-medium">Share</h4>
                        <p className="text-sm text-gray-600">Deploy sanitized sandboxes for your team to use safely</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeSection === 'quickstart' && (
            <div className="space-y-8">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-4">Quick Start Guide</h1>
                <p className="text-lg text-gray-600 mb-8">
                  Get up and running with SandboxDB in minutes.
                </p>
              </div>

              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <div className="flex items-center space-x-2">
                      <span className="flex items-center justify-center w-8 h-8 bg-blue-100 text-blue-600 rounded-full text-sm font-semibold">1</span>
                      <CardTitle>Install SandboxDB</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="bg-gray-900 text-gray-100 p-4 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-green-400"># Install globally via npm</span>
                        <Button variant="ghost" size="sm" onClick={() => copyToClipboard('npm install -g @sandboxdb/cli')}>
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                      <code className="text-blue-300">npm install -g @sandboxdb/cli</code>
                    </div>
                    <p className="text-sm text-gray-600">
                      This installs the SandboxDB CLI globally on your system, giving you access to all commands.
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <div className="flex items-center space-x-2">
                      <span className="flex items-center justify-center w-8 h-8 bg-green-100 text-green-600 rounded-full text-sm font-semibold">2</span>
                      <CardTitle>Create Account & Login</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="bg-gray-900 text-gray-100 p-4 rounded-lg">
                      <div className="space-y-2 text-blue-300">
                        <div className="flex items-center space-x-2">
                          <span className="text-green-400">$</span>
                          <span>sandboxdb register</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-green-400">$</span>
                          <span>sandboxdb login</span>
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600">
                      Register for a SandboxDB account or login with your existing credentials.
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <div className="flex items-center space-x-2">
                      <span className="flex items-center justify-center w-8 h-8 bg-purple-100 text-purple-600 rounded-full text-sm font-semibold">3</span>
                      <CardTitle>Add Your Database</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="bg-gray-900 text-gray-100 p-4 rounded-lg">
                      <div className="space-y-2 text-blue-300">
                        <div className="flex items-center space-x-2">
                          <span className="text-green-400">$</span>
                          <span>sandboxdb source add production</span>
                        </div>
                        <div className="text-gray-400 text-sm">
                          # Or with connection string directly:
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-green-400">$</span>
                          <span>sandboxdb source add production --url "postgres://user:pass@host:port/db"</span>
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600">
                      Connect to your PostgreSQL or MySQL database. SandboxDB only needs read-only access.
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <div className="flex items-center space-x-2">
                      <span className="flex items-center justify-center w-8 h-8 bg-orange-100 text-orange-600 rounded-full text-sm font-semibold">4</span>
                      <CardTitle>Create Your First Sandbox</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="bg-gray-900 text-gray-100 p-4 rounded-lg">
                      <div className="space-y-2 text-blue-300">
                        <div className="flex items-center space-x-2">
                          <span className="text-green-400">$</span>
                          <span>sandboxdb plan production</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-green-400">$</span>
                          <span>sandboxdb extract production --slice "recent_users"</span>
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600">
                      Analyze your database schema and create your first data slice with automatic PII masking.
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {activeSection === 'cli' && (
            <div className="space-y-8">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-4">CLI Reference</h1>
                <p className="text-lg text-gray-600 mb-8">
                  Complete command-line interface documentation for SandboxDB.
                </p>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Authentication Commands</CardTitle>
                  <CardDescription>Manage your SandboxDB account authentication</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div>
                      <div className="font-mono text-sm bg-gray-100 p-2 rounded mb-1">sandboxdb login</div>
                      <p className="text-sm text-gray-600">Login to your SandboxDB account</p>
                    </div>
                    <div>
                      <div className="font-mono text-sm bg-gray-100 p-2 rounded mb-1">sandboxdb register</div>
                      <p className="text-sm text-gray-600">Register a new SandboxDB account</p>
                    </div>
                    <div>
                      <div className="font-mono text-sm bg-gray-100 p-2 rounded mb-1">sandboxdb logout</div>
                      <p className="text-sm text-gray-600">Logout from current session</p>
                    </div>
                    <div>
                      <div className="font-mono text-sm bg-gray-100 p-2 rounded mb-1">sandboxdb whoami</div>
                      <p className="text-sm text-gray-600">Show current authenticated user</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Source Management Commands</CardTitle>
                  <CardDescription>Manage database connections and sources</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div>
                      <div className="font-mono text-sm bg-gray-100 p-2 rounded mb-1">sandboxdb source list</div>
                      <p className="text-sm text-gray-600">List all configured database sources</p>
                    </div>
                    <div>
                      <div className="font-mono text-sm bg-gray-100 p-2 rounded mb-1">sandboxdb source add &lt;name&gt;</div>
                      <p className="text-sm text-gray-600">Add new database source (interactive mode)</p>
                    </div>
                    <div>
                      <div className="font-mono text-sm bg-gray-100 p-2 rounded mb-1">sandboxdb source add &lt;name&gt; --url &lt;url&gt; --type &lt;type&gt;</div>
                      <p className="text-sm text-gray-600">Add new database source with flags</p>
                    </div>
                    <div>
                      <div className="font-mono text-sm bg-gray-100 p-2 rounded mb-1">sandboxdb source test &lt;name&gt;</div>
                      <p className="text-sm text-gray-600">Test database connection</p>
                    </div>
                    <div>
                      <div className="font-mono text-sm bg-gray-100 p-2 rounded mb-1">sandboxdb source remove &lt;name&gt;</div>
                      <p className="text-sm text-gray-600">Remove database source</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Advanced Commands</CardTitle>
                  <CardDescription>Additional CLI features and options</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div>
                      <div className="font-mono text-sm bg-gray-100 p-2 rounded mb-1">sandboxdb plan &lt;source&gt;</div>
                      <p className="text-sm text-gray-600">Analyze database schema and plan extractions</p>
                    </div>
                    <div>
                      <div className="font-mono text-sm bg-gray-100 p-2 rounded mb-1">sandboxdb extract &lt;source&gt; --slice &lt;name&gt;</div>
                      <p className="text-sm text-gray-600">Extract data slice with PII masking</p>
                    </div>
                    <div>
                      <div className="font-mono text-sm bg-gray-100 p-2 rounded mb-1">sandboxdb share &lt;sandbox&gt;</div>
                      <p className="text-sm text-gray-600">Share sandbox with team members</p>
                    </div>
                    <div>
                      <div className="font-mono text-sm bg-gray-100 p-2 rounded mb-1">sandboxdb --help</div>
                      <p className="text-sm text-gray-600">Show all available commands and options</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeSection === 'examples' && (
            <div className="space-y-8">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-4">Examples</h1>
                <p className="text-lg text-gray-600 mb-8">
                  Common SandboxDB usage patterns and real-world examples.
                </p>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Basic Workflow</CardTitle>
                  <CardDescription>Complete example from setup to sharing</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="bg-gray-900 text-gray-100 p-4 rounded-lg">
                    <div className="space-y-2 text-sm">
                      <div className="text-green-400"># 1. Install and setup</div>
                      <div className="text-blue-300">npm install -g @sandboxdb/cli</div>
                      <div className="text-blue-300">sandboxdb register</div>
                      <div className="text-blue-300">sandboxdb login</div>
                      <div className="mt-3 text-green-400"># 2. Add your production database</div>
                      <div className="text-blue-300">sandboxdb source add production \</div>
                      <div className="text-blue-300 ml-4">--url "postgres://readonly:pass@prod.example.com:5432/app" \</div>
                      <div className="text-blue-300 ml-4">--type postgres</div>
                      <div className="mt-3 text-green-400"># 3. Analyze and create a slice</div>
                      <div className="text-blue-300">sandboxdb plan production</div>
                      <div className="text-blue-300">sandboxdb extract production --slice "recent_users" \</div>
                      <div className="text-blue-300 ml-4">--where "created_at > '2024-01-01'" \</div>
                      <div className="text-blue-300 ml-4">--limit 1000</div>
                      <div className="mt-3 text-green-400"># 4. Share with your team</div>
                      <div className="text-blue-300">sandboxdb share recent_users --team developers</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>CI/CD Integration</CardTitle>
                  <CardDescription>Automated testing with fresh data</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="bg-gray-900 text-gray-100 p-4 rounded-lg">
                    <div className="space-y-2 text-sm">
                      <div className="text-green-400"># .github/workflows/test.yml</div>
                      <div className="text-purple-300">name: Test with Fresh Data</div>
                      <div className="text-purple-300">on: [push, pull_request]</div>
                      <div className="text-purple-300 mt-3">jobs:</div>
                      <div className="text-purple-300 ml-2">test:</div>
                      <div className="text-purple-300 ml-4">runs-on: ubuntu-latest</div>
                      <div className="text-purple-300 ml-4">steps:</div>
                      <div className="text-blue-300 ml-6">- uses: actions/checkout@v3</div>
                      <div className="text-blue-300 ml-6">- name: Setup SandboxDB</div>
                      <div className="text-blue-300 ml-8">run: |</div>
                      <div className="text-blue-300 ml-10">npm install -g @sandboxdb/cli</div>
                      <div className="text-blue-300 ml-10">echo "$SANDBOXDB_TOKEN" | sandboxdb login --token</div>
                      <div className="text-blue-300 ml-10">sandboxdb extract production --slice "test_data"</div>
                      <div className="text-blue-300 ml-10">sandboxdb deploy test_data --env testing</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Team Sharing Scenarios</CardTitle>
                  <CardDescription>Different ways to share data safely</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">For QA Testing</h4>
                    <div className="bg-gray-900 text-gray-100 p-3 rounded text-sm">
                      <div className="text-green-400"># Create subset with edge cases</div>
                      <div className="text-blue-300">sandboxdb extract production --slice "qa_edge_cases" \</div>
                      <div className="text-blue-300 ml-4">--include "users,orders,payments" \</div>
                      <div className="text-blue-300 ml-4">--where "status IN ('pending', 'failed')"</div>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">For Development</h4>
                    <div className="bg-gray-900 text-gray-100 p-3 rounded text-sm">
                      <div className="text-green-400"># Regular data refresh for dev environment</div>
                      <div className="text-blue-300">sandboxdb extract production --slice "dev_data" \</div>
                      <div className="text-blue-300 ml-4">--sample 0.1 \</div>
                      <div className="text-blue-300 ml-4">--mask-pii</div>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">For Analytics</h4>
                    <div className="bg-gray-900 text-gray-100 p-3 rounded text-sm">
                      <div className="text-green-400"># Anonymized data for analysis</div>
                      <div className="text-blue-300">sandboxdb extract production --slice "analytics" \</div>
                      <div className="text-blue-300 ml-4">--anonymize \</div>
                      <div className="text-blue-300 ml-4">--exclude "logs,sessions"</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}