'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Database,
  Share2,
  Shield,
  Zap,
  ArrowRight,
  Play,
  CheckCircle,
  Star,
  Users,
  Clock,
  Terminal,
  Sparkles,
  Layers,
  GitBranch,
  Lock,
  Rocket
} from 'lucide-react';

export default function HomePage() {
  const [mounted, setMounted] = useState(false);
  const [currentTestimonial, setCurrentTestimonial] = useState(0);

  useEffect(() => {
    setMounted(true);
    const interval = setInterval(() => {
      setCurrentTestimonial((prev) => (prev + 1) % 3);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const testimonials = [
    {
      quote: "SandboxDB has revolutionized how we handle test data. Safe, fast, and incredibly easy to use.",
      author: "Sarah Chen",
      role: "Lead Engineer at TechCorp",
      avatar: "SC"
    },
    {
      quote: "The PII masking and referential integrity features are game-changers for compliance.",
      author: "Michael Rodriguez",
      role: "Data Privacy Officer",
      avatar: "MR"
    },
    {
      quote: "Our demo environments are now consistent and reproducible. Customer presentations are seamless.",
      author: "Alex Johnson",
      role: "Product Manager",
      avatar: "AJ"
    }
  ];

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 gradient-hero">
        <div className="absolute inset-0 bg-grid-slate-100 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))]" />
        <div className="absolute top-0 left-1/4 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob" />
        <div className="absolute top-0 right-1/4 w-72 h-72 bg-yellow-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000" />
        <div className="absolute -bottom-8 left-1/3 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000" />
      </div>

      {/* Navigation */}
      <nav className="relative z-10 backdrop-blur-sm bg-white/80 border-b border-white/20">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                <Database className="h-5 w-5 text-primary" />
              </div>
              <span className="text-xl font-bold text-gradient">SandboxDB</span>
            </div>
            <div className="hidden md:flex items-center space-x-8">
              <Link href="#features" className="text-gray-600 hover:text-primary transition-colors duration-200">Features</Link>
              <Link href="#pricing" className="text-gray-600 hover:text-primary transition-colors duration-200">Pricing</Link>
              <Link href="#docs" className="text-gray-600 hover:text-primary transition-colors duration-200">Docs</Link>
              <Link href="/login">
                <Button variant="ghost">Sign In</Button>
              </Link>
              <Link href="/register">
                <Button>Get Started</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative z-10 container mx-auto px-4 py-20">
        <div className={`text-center transition-all duration-1000 ${mounted ? 'animate-fade-in' : 'opacity-0'}`}>
          <div className="inline-flex items-center space-x-2 bg-primary/10 px-4 py-2 rounded-full text-sm font-medium text-primary mb-8">
            <Sparkles className="h-4 w-4" />
            <span>Revolutionizing Database Testing</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6">
            <span className="text-gradient">Portable Micro-Databases</span>
            <br />
            <span className="text-gray-800">for Modern Teams</span>
          </h1>

          <p className="text-xl text-gray-600 mb-12 max-w-3xl mx-auto leading-relaxed">
            Extract safe, minimal, and shareable database slices. Perfect for debugging, demos,
            prototyping, and QA with automatic PII masking and referential integrity.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link href="/register">
              <Button size="xl" className="group">
                Start Free Trial
                <ArrowRight className="ml-2 h-5 w-5 transition-transform duration-200 group-hover:translate-x-1" />
              </Button>
            </Link>
            <Link href="#demo">
              <Button variant="outline" size="xl" className="group">
                <Play className="mr-2 h-5 w-5" />
                Watch Demo
              </Button>
            </Link>
          </div>

          {/* Social Proof */}
          <div className="flex items-center justify-center space-x-8 text-sm text-gray-500">
            <div className="flex items-center space-x-1">
              <Users className="h-4 w-4" />
              <span>1000+ developers</span>
            </div>
            <div className="flex items-center space-x-1">
              <Star className="h-4 w-4 text-yellow-500" />
              <span>4.9/5 rating</span>
            </div>
            <div className="flex items-center space-x-1">
              <Shield className="h-4 w-4" />
              <span>SOC 2 compliant</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="relative z-10 py-20 bg-white/50 backdrop-blur-sm">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Everything you need for safe data handling</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Built by engineers, for engineers. Security and privacy by design.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-20">
            <Card variant="elevated" hover="lift" className="text-center group">
              <CardHeader>
                <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-primary/20 transition-colors duration-200">
                  <Database className="h-8 w-8 text-primary" />
                </div>
                <CardTitle className="text-xl">Safe Slices</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base">
                  Extract subsets with referential integrity preserved and PII automatically masked
                </CardDescription>
              </CardContent>
            </Card>

            <Card variant="elevated" hover="lift" className="text-center group">
              <CardHeader>
                <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-primary/20 transition-colors duration-200">
                  <Share2 className="h-8 w-8 text-primary" />
                </div>
                <CardTitle className="text-xl">Easy Sharing</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base">
                  Share via portable files or ephemeral hosted Postgres sandboxes with TTL
                </CardDescription>
              </CardContent>
            </Card>

            <Card variant="elevated" hover="lift" className="text-center group">
              <CardHeader>
                <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-primary/20 transition-colors duration-200">
                  <Lock className="h-8 w-8 text-primary" />
                </div>
                <CardTitle className="text-xl">Privacy First</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base">
                  Built-in PII masking, read-only sources, and configurable access controls
                </CardDescription>
              </CardContent>
            </Card>

            <Card variant="elevated" hover="lift" className="text-center group">
              <CardHeader>
                <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-primary/20 transition-colors duration-200">
                  <GitBranch className="h-8 w-8 text-primary" />
                </div>
                <CardTitle className="text-xl">Version Control</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base">
                  Snapshots, diffs, and rollbacks for reproducible data environments
                </CardDescription>
              </CardContent>
            </Card>
          </div>

          {/* CLI Demo */}
          <Card variant="elevated" className="bg-gray-900 text-white border-0 overflow-hidden">
            <CardHeader>
              <div className="flex items-center space-x-2">
                <Terminal className="h-6 w-6 text-green-400" />
                <CardTitle className="text-white text-2xl">Quick Start in 3 Commands</CardTitle>
              </div>
              <CardDescription className="text-gray-300 text-lg">
                Get up and running in minutes with our powerful CLI
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-black/50 p-6 rounded-lg font-mono text-sm space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="text-green-400">$</span>
                  <span className="text-gray-300"># Connect to your database</span>
                </div>
                <div className="text-blue-300">sandboxdb source add prod --url "postgres://readonly@db.prod"</div>

                <div className="flex items-center space-x-2 pt-4">
                  <span className="text-green-400">$</span>
                  <span className="text-gray-300"># Extract a slice</span>
                </div>
                <div className="text-blue-300">sandboxdb extract --source prod --tables users,orders --limit-per-table 100</div>

                <div className="flex items-center space-x-2 pt-4">
                  <span className="text-green-400">$</span>
                  <span className="text-gray-300"># Share as ephemeral sandbox</span>
                </div>
                <div className="text-blue-300">sandboxdb share slice.duckdb --ttl 24h --mode writable</div>
              </div>

              <div className="mt-6">
                <Link href="/docs">
                  <Button variant="outline" className="bg-white/10 border-white/20 text-white hover:bg-white/20">
                    <Rocket className="mr-2 h-4 w-4" />
                    View Full Documentation
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Use Cases */}
      <section className="relative z-10 py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Trusted by teams worldwide</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              From startups to enterprise, SandboxDB powers modern data workflows
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mb-20">
            <Card variant="elevated" hover="glow" className="text-center">
              <CardHeader>
                <div className="text-4xl mb-4">🐛</div>
                <CardTitle className="text-xl">Debugging & QA</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base">
                  QA extracts 100 users + related orders. Masks PII. Shares ephemeral DB with dev team.
                </CardDescription>
                <div className="mt-4 flex items-center justify-center space-x-2 text-sm text-green-600">
                  <CheckCircle className="h-4 w-4" />
                  <span>Instant test data</span>
                </div>
              </CardContent>
            </Card>

            <Card variant="elevated" hover="glow" className="text-center">
              <CardHeader>
                <div className="text-4xl mb-4">🎬</div>
                <CardTitle className="text-xl">Demos & Sales</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base">
                  PM creates writable sandbox with synthetic data. Adds demo products. Promotes snapshot for reuse.
                </CardDescription>
                <div className="mt-4 flex items-center justify-center space-x-2 text-sm text-blue-600">
                  <Clock className="h-4 w-4" />
                  <span>TTL sandboxes</span>
                </div>
              </CardContent>
            </Card>

            <Card variant="elevated" hover="glow" className="text-center">
              <CardHeader>
                <div className="text-4xl mb-4">🧪</div>
                <CardTitle className="text-xl">Research & Prototyping</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base">
                  Data scientist extracts stratified sample. Exports to Parquet. Iterates locally without hammering prod.
                </CardDescription>
                <div className="mt-4 flex items-center justify-center space-x-2 text-sm text-purple-600">
                  <Layers className="h-4 w-4" />
                  <span>Multiple formats</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Testimonials Carousel */}
          <Card variant="elevated" className="max-w-4xl mx-auto text-center">
            <CardContent className="py-12">
              <div className="transition-all duration-500 ease-in-out">
                <blockquote className="text-2xl font-medium text-gray-800 mb-6">
                  "{testimonials[currentTestimonial].quote}"
                </blockquote>
                <div className="flex items-center justify-center space-x-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary font-semibold">
                    {testimonials[currentTestimonial].avatar}
                  </div>
                  <div className="text-left">
                    <div className="font-semibold text-gray-800">{testimonials[currentTestimonial].author}</div>
                    <div className="text-gray-600">{testimonials[currentTestimonial].role}</div>
                  </div>
                </div>
              </div>

              <div className="flex justify-center space-x-2 mt-8">
                {testimonials.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentTestimonial(index)}
                    className={`w-2 h-2 rounded-full transition-colors duration-200 ${
                      index === currentTestimonial ? 'bg-primary' : 'bg-gray-300'
                    }`}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative z-10 py-20 bg-primary/5">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-4">Ready to revolutionize your data workflows?</h2>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Join thousands of developers already using SandboxDB to build better applications with safe, shareable data.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register">
              <Button size="xl" variant="gradient" className="group">
                Start Free Trial
                <ArrowRight className="ml-2 h-5 w-5 transition-transform duration-200 group-hover:translate-x-1" />
              </Button>
            </Link>
            <Link href="/contact">
              <Button size="xl" variant="outline">
                Contact Sales
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 bg-gray-900 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Database className="h-6 w-6 text-primary" />
                <span className="text-xl font-bold">SandboxDB</span>
              </div>
              <p className="text-gray-400">
                The modern platform for safe, shareable database slices.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Product</h3>
              <div className="space-y-2 text-gray-400">
                <Link href="/features" className="block hover:text-white transition-colors duration-200">Features</Link>
                <Link href="/pricing" className="block hover:text-white transition-colors duration-200">Pricing</Link>
                <Link href="/docs" className="block hover:text-white transition-colors duration-200">Documentation</Link>
              </div>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Company</h3>
              <div className="space-y-2 text-gray-400">
                <Link href="/about" className="block hover:text-white transition-colors duration-200">About</Link>
                <Link href="/blog" className="block hover:text-white transition-colors duration-200">Blog</Link>
                <Link href="/careers" className="block hover:text-white transition-colors duration-200">Careers</Link>
              </div>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Support</h3>
              <div className="space-y-2 text-gray-400">
                <Link href="/help" className="block hover:text-white transition-colors duration-200">Help Center</Link>
                <Link href="/contact" className="block hover:text-white transition-colors duration-200">Contact</Link>
                <Link href="/status" className="block hover:text-white transition-colors duration-200">Status</Link>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2024 SandboxDB. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}