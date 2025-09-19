'use client';

import { useState, useEffect } from 'react';
import { ProtectedRoute } from '@/components/protected-route';
import { DashboardLayout } from '@/components/dashboard-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/auth-context';
import { api } from '@/lib/api';
import {
  Database,
  Plus,
  Trash2,
  TestTube,
  AlertCircle,
  CheckCircle,
  Clock,
  Settings,
  Eye,
  EyeOff,
  RefreshCw,
  Zap,
  Shield,
  ExternalLink,
  Copy,
  Edit3,
} from 'lucide-react';

interface DatabaseSource {
  id: string;
  name: string;
  type: 'postgres' | 'mysql';
  connectionUrl: string;
  isReadOnly: boolean;
  createdAt: string;
  updatedAt: string;
}

interface TestResult {
  success: boolean;
  message: string;
  details?: any;
}

export default function SourcesPage() {
  const { user } = useAuth();
  const [sources, setSources] = useState<DatabaseSource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [testingSourceId, setTestingSourceId] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<Record<string, TestResult>>({});
  const [mounted, setMounted] = useState(false);

  // Add form state
  const [formData, setFormData] = useState({
    name: '',
    type: 'postgres' as 'postgres' | 'mysql',
    connectionUrl: '',
    isReadOnly: true
  });
  const [showConnectionUrl, setShowConnectionUrl] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setMounted(true);
    loadSources();
  }, []);

  const loadSources = async () => {
    try {
      setLoading(true);
      const response = await api.sources.list();
      setSources(response.data);
    } catch (err) {
      setError('Failed to load sources');
      console.error('Error loading sources:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddSource = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      await api.sources.add({
        name: formData.name,
        type: formData.type,
        connectionUrl: formData.connectionUrl,
        isReadOnly: formData.isReadOnly
      });

      // Reset form and refresh list
      setFormData({
        name: '',
        type: 'postgres',
        connectionUrl: '',
        isReadOnly: true
      });
      setShowAddForm(false);
      await loadSources();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to add source');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTestSource = async (sourceId: string) => {
    setTestingSourceId(sourceId);
    try {
      const response = await api.sources.test(sourceId);
      setTestResults(prev => ({
        ...prev,
        [sourceId]: response.data
      }));
    } catch (err: any) {
      setTestResults(prev => ({
        ...prev,
        [sourceId]: {
          success: false,
          message: err.response?.data?.message || 'Connection test failed',
          details: err.response?.data?.details
        }
      }));
    } finally {
      setTestingSourceId(null);
    }
  };

  const handleDeleteSource = async (sourceId: string, sourceName: string) => {
    if (!confirm(`Are you sure you want to delete the source "${sourceName}"?`)) {
      return;
    }

    try {
      await api.sources.delete(sourceId);
      await loadSources();
      // Remove test result
      setTestResults(prev => {
        const updated = { ...prev };
        delete updated[sourceId];
        return updated;
      });
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete source');
    }
  };

  const copyConnectionUrl = (url: string) => {
    navigator.clipboard.writeText(url);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getSourceTypeIcon = (type: string) => {
    switch (type) {
      case 'postgres':
        return <Database className="h-5 w-5 text-blue-600" />;
      case 'mysql':
        return <Database className="h-5 w-5 text-orange-600" />;
      default:
        return <Database className="h-5 w-5 text-gray-600" />;
    }
  };

  const getTestResultBadge = (result: TestResult) => {
    if (result.success) {
      return (
        <div className="flex items-center space-x-1 text-green-600 bg-green-50 px-2 py-1 rounded-full text-xs">
          <CheckCircle className="h-3 w-3" />
          <span>Connected</span>
        </div>
      );
    } else {
      return (
        <div className="flex items-center space-x-1 text-red-600 bg-red-50 px-2 py-1 rounded-full text-xs">
          <AlertCircle className="h-3 w-3" />
          <span>Failed</span>
        </div>
      );
    }
  };

  return (
    <ProtectedRoute>
      <DashboardLayout>
        <div className="space-y-8 p-6">
          {/* Header */}
          <div className={`transition-all duration-700 ${mounted ? 'animate-slide-up' : 'opacity-0'}`}>
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Database Sources</h1>
                <p className="text-lg text-gray-600">
                  Manage your database connections and test connectivity
                </p>
              </div>
              <Button
                size="lg"
                onClick={() => setShowAddForm(true)}
                className="group"
                disabled={showAddForm}
              >
                <Plus className="mr-2 h-5 w-5" />
                Add Source
                <Zap className="ml-2 h-4 w-4 transition-transform duration-200 group-hover:scale-110" />
              </Button>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg animate-slide-down">
              <div className="flex items-center space-x-2">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                <span>{error}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setError('')}
                  className="ml-auto text-red-600 hover:text-red-800"
                >
                  ×
                </Button>
              </div>
            </div>
          )}

          {/* Add Source Form */}
          {showAddForm && (
            <Card variant="elevated" className={`transition-all duration-500 ${mounted ? 'animate-slide-down' : 'opacity-0'}`}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Plus className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle>Add New Database Source</CardTitle>
                      <CardDescription>
                        Connect to your PostgreSQL or MySQL database
                      </CardDescription>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowAddForm(false)}
                    disabled={submitting}
                  >
                    ×
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAddSource} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Source Name *</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="production, staging, development..."
                        required
                        disabled={submitting}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="type">Database Type *</Label>
                      <select
                        id="type"
                        value={formData.type}
                        onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as 'postgres' | 'mysql' }))}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                        disabled={submitting}
                      >
                        <option value="postgres">PostgreSQL</option>
                        <option value="mysql">MySQL</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="connectionUrl">Connection URL *</Label>
                    <div className="relative">
                      <Input
                        id="connectionUrl"
                        type={showConnectionUrl ? "text" : "password"}
                        value={formData.connectionUrl}
                        onChange={(e) => setFormData(prev => ({ ...prev, connectionUrl: e.target.value }))}
                        placeholder="postgres://user:password@host:port/database"
                        required
                        disabled={submitting}
                        className="pr-12"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConnectionUrl(!showConnectionUrl)}
                        className="absolute inset-y-0 right-0 flex items-center pr-4 text-gray-400 hover:text-gray-600"
                        disabled={submitting}
                      >
                        {showConnectionUrl ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="isReadOnly"
                      checked={formData.isReadOnly}
                      onChange={(e) => setFormData(prev => ({ ...prev, isReadOnly: e.target.checked }))}
                      className="rounded border-gray-300 text-primary focus:ring-primary"
                      disabled={submitting}
                    />
                    <Label htmlFor="isReadOnly" className="text-sm flex items-center space-x-1">
                      <Shield className="h-4 w-4 text-green-600" />
                      <span>Read-only access (recommended)</span>
                    </Label>
                  </div>

                  <div className="flex space-x-3 pt-4">
                    <Button type="submit" disabled={submitting} className="group">
                      {submitting ? (
                        <>
                          <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                          Adding...
                        </>
                      ) : (
                        <>
                          <Plus className="mr-2 h-4 w-4" />
                          Add Source
                        </>
                      )}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowAddForm(false)}
                      disabled={submitting}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {/* Sources List */}
          <div className={`transition-all duration-700 delay-200 ${mounted ? 'animate-slide-up' : 'opacity-0'}`}>
            {loading ? (
              <div className="text-center py-12">
                <RefreshCw className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
                <p className="text-gray-500">Loading sources...</p>
              </div>
            ) : sources.length === 0 ? (
              <Card variant="elevated" className="text-center py-12">
                <CardContent>
                  <Database className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No sources configured</h3>
                  <p className="text-gray-600 mb-6">
                    Add your first database source to get started with SandboxDB
                  </p>
                  <Button onClick={() => setShowAddForm(true)} className="group">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Your First Source
                    <Zap className="ml-2 h-4 w-4 transition-transform duration-200 group-hover:scale-110" />
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-6">
                {sources.map((source, index) => {
                  const testResult = testResults[source.id];
                  const isTestLoading = testingSourceId === source.id;

                  return (
                    <Card
                      key={source.id}
                      variant="elevated"
                      hover="lift"
                      className={`group transition-all duration-300 delay-${index * 100}`}
                    >
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start space-x-4 flex-1">
                            <div className="p-3 bg-gray-50 rounded-xl group-hover:bg-gray-100 transition-colors duration-200">
                              {getSourceTypeIcon(source.type)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center space-x-3 mb-2">
                                <h3 className="text-lg font-semibold text-gray-900">{source.name}</h3>
                                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full uppercase">
                                  {source.type}
                                </span>
                                {source.isReadOnly && (
                                  <span className="text-xs bg-green-100 text-green-600 px-2 py-1 rounded-full flex items-center space-x-1">
                                    <Shield className="h-3 w-3" />
                                    <span>Read-only</span>
                                  </span>
                                )}
                                {testResult && getTestResultBadge(testResult)}
                              </div>

                              <div className="space-y-2">
                                <div className="flex items-center space-x-2 text-sm text-gray-600">
                                  <ExternalLink className="h-4 w-4" />
                                  <span className="font-mono text-xs bg-gray-50 px-2 py-1 rounded">
                                    {source.connectionUrl.replace(/\/\/[^:]+:[^@]+@/, '//***:***@')}
                                  </span>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => copyConnectionUrl(source.connectionUrl)}
                                    className="h-6 w-6 p-0"
                                  >
                                    <Copy className="h-3 w-3" />
                                  </Button>
                                </div>

                                <div className="flex items-center space-x-4 text-xs text-gray-500">
                                  <span>Created: {formatDate(source.createdAt)}</span>
                                  <span>Updated: {formatDate(source.updatedAt)}</span>
                                </div>

                                {testResult && !testResult.success && (
                                  <div className="text-xs text-red-600 bg-red-50 p-2 rounded">
                                    <strong>Error:</strong> {testResult.message}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleTestSource(source.id)}
                              disabled={isTestLoading}
                              className="group"
                            >
                              {isTestLoading ? (
                                <>
                                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                                  Testing...
                                </>
                              ) : (
                                <>
                                  <TestTube className="mr-2 h-4 w-4" />
                                  Test
                                </>
                              )}
                            </Button>

                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteSource(source.id, source.name)}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>

          {/* Quick Actions */}
          {sources.length > 0 && (
            <Card variant="elevated" className={`transition-all duration-700 delay-300 ${mounted ? 'animate-slide-up' : 'opacity-0'}`}>
              <CardHeader>
                <div className="flex items-center space-x-2">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Zap className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <CardTitle>Quick Actions</CardTitle>
                    <CardDescription>
                      Common operations for your database sources
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Button variant="outline" className="h-auto p-4 text-left group">
                    <div className="flex items-center space-x-3">
                      <TestTube className="h-5 w-5 text-green-600" />
                      <div>
                        <div className="font-medium">Test All Connections</div>
                        <div className="text-xs text-gray-500">Verify all sources are accessible</div>
                      </div>
                    </div>
                  </Button>

                  <Button variant="outline" className="h-auto p-4 text-left group">
                    <div className="flex items-center space-x-3">
                      <RefreshCw className="h-5 w-5 text-blue-600" />
                      <div>
                        <div className="font-medium">Refresh Sources</div>
                        <div className="text-xs text-gray-500">Reload the sources list</div>
                      </div>
                    </div>
                  </Button>

                  <Button variant="outline" className="h-auto p-4 text-left group">
                    <div className="flex items-center space-x-3">
                      <Settings className="h-5 w-5 text-gray-600" />
                      <div>
                        <div className="font-medium">Bulk Operations</div>
                        <div className="text-xs text-gray-500">Manage multiple sources</div>
                      </div>
                    </div>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}