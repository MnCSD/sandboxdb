'use client';

import { useState, useEffect } from 'react';
import { ProtectedRoute } from '@/components/protected-route';
import { DashboardLayout } from '@/components/dashboard-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/auth-context';
import { api } from '@/lib/api';
import {
  Database,
  Plus,
  ArrowRight,
  Activity,
  Users,
} from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  const { user } = useAuth();
  const [mounted, setMounted] = useState(false);
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setMounted(true);
    fetchSources();
  }, []);

  const fetchSources = async () => {
    try {
      const response = await api.sources.list();
      if (response.success && response.data) {
        setSources(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch sources:', error);
    } finally {
      setLoading(false);
    }
  };

  const hasSources = sources.length > 0;

  if (loading) {
    return (
      <ProtectedRoute>
        <DashboardLayout>
          <div className="p-8 max-w-4xl mx-auto text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <DashboardLayout>
        <div className="p-8 max-w-4xl mx-auto">
          {!hasSources ? (
            <>
              <div className={`text-center mb-12 transition-opacity duration-500 ${mounted ? 'opacity-100' : 'opacity-0'}`}>
                <h1 className="text-4xl font-bold text-gray-900 mb-4">
                  Welcome to SandboxDB
                </h1>
                <p className="text-xl text-gray-600 mb-8">
                  Safely extract and share database snapshots
                </p>
                <Link href="/dashboard/sources">
                  <Button size="lg" className="group">
                    <Database className="mr-2 h-5 w-5" />
                    Add Your First Database
                    <ArrowRight className="ml-2 h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </Button>
                </Link>
              </div>

              <div className={`grid grid-cols-1 md:grid-cols-3 gap-6 transition-opacity duration-700 delay-200 ${mounted ? 'opacity-100' : 'opacity-0'}`}>
                <Card className="text-center p-6">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                    <Database className="h-6 w-6 text-blue-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">Connect</h3>
                  <p className="text-sm text-gray-600">
                    Securely connect to your PostgreSQL or MySQL database
                  </p>
                </Card>

                <Card className="text-center p-6">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                    <Plus className="h-6 w-6 text-green-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">Extract</h3>
                  <p className="text-sm text-gray-600">
                    Create safe data slices with automatic PII masking
                  </p>
                </Card>

                <Card className="text-center p-6">
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                    <ArrowRight className="h-6 w-6 text-purple-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">Share</h3>
                  <p className="text-sm text-gray-600">
                    Share sanitized data safely with your team
                  </p>
                </Card>
              </div>
            </>
          ) : (
            <>
              <div className={`mb-8 transition-opacity duration-500 ${mounted ? 'opacity-100' : 'opacity-0'}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">
                      Dashboard
                    </h1>
                    <p className="text-lg text-gray-600">
                      {sources.length} database source{sources.length !== 1 ? 's' : ''} connected
                    </p>
                  </div>
                  <Link href="/dashboard/sources">
                    <Button className="group">
                      <Plus className="mr-2 h-4 w-4" />
                      Add Source
                      <ArrowRight className="ml-2 h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                    </Button>
                  </Link>
                </div>
              </div>

              <div className={`grid grid-cols-1 md:grid-cols-3 gap-6 transition-opacity duration-700 delay-200 ${mounted ? 'opacity-100' : 'opacity-0'}`}>
                <Card className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 mb-1">Connected Sources</p>
                      <p className="text-2xl font-bold text-gray-900">{sources.length}</p>
                    </div>
                    <div className="p-3 bg-blue-100 rounded-lg">
                      <Database className="h-6 w-6 text-blue-600" />
                    </div>
                  </div>
                </Card>

                <Card className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 mb-1">Active Slices</p>
                      <p className="text-2xl font-bold text-gray-900">0</p>
                    </div>
                    <div className="p-3 bg-green-100 rounded-lg">
                      <Activity className="h-6 w-6 text-green-600" />
                    </div>
                  </div>
                </Card>

                <Card className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 mb-1">Shared Sandboxes</p>
                      <p className="text-2xl font-bold text-gray-900">0</p>
                    </div>
                    <div className="p-3 bg-purple-100 rounded-lg">
                      <Users className="h-6 w-6 text-purple-600" />
                    </div>
                  </div>
                </Card>
              </div>
            </>
          )}
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}