import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Database, Share2, Shield, Zap } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="container mx-auto px-4 py-8">
      {/* Hero Section */}
      <div className="text-center mb-16">
        <h1 className="text-4xl font-bold tracking-tight sm:text-6xl mb-6">
          🧪 SandboxDB
        </h1>
        <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
          Portable Micro-Databases for safe, minimal, and shareable database slices.
          Extract production-like datasets for debugging, demos, prototyping, and QA.
        </p>
        <div className="flex gap-4 justify-center">
          <Button size="lg">
            Get Started
          </Button>
          <Button variant="outline" size="lg">
            View Documentation
          </Button>
        </div>
      </div>

      {/* Features Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
        <Card>
          <CardHeader>
            <Database className="h-10 w-10 text-primary mb-2" />
            <CardTitle>Safe Slices</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Extract subsets with referential integrity preserved and PII automatically masked
            </CardDescription>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <Share2 className="h-10 w-10 text-primary mb-2" />
            <CardTitle>Easy Sharing</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Share via portable files or ephemeral hosted Postgres sandboxes with TTL
            </CardDescription>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <Shield className="h-10 w-10 text-primary mb-2" />
            <CardTitle>Privacy First</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Built-in PII masking, read-only sources, and configurable access controls
            </CardDescription>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <Zap className="h-10 w-10 text-primary mb-2" />
            <CardTitle>Version Control</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Snapshots, diffs, and rollbacks for reproducible data environments
            </CardDescription>
          </CardContent>
        </Card>
      </div>

      {/* CLI Example */}
      <div className="bg-card rounded-lg p-6 mb-16">
        <h3 className="text-2xl font-semibold mb-4">Quick Start</h3>
        <div className="bg-muted p-4 rounded font-mono text-sm">
          <div className="text-muted-foreground"># Connect to your database</div>
          <div>sandboxdb source add prod --url "postgres://readonly@db.prod"</div>
          <br />
          <div className="text-muted-foreground"># Extract a slice</div>
          <div>sandboxdb extract --source prod --tables users,orders --limit-per-table 100</div>
          <br />
          <div className="text-muted-foreground"># Share as ephemeral sandbox</div>
          <div>sandboxdb share slice.duckdb --ttl 24h --mode writable</div>
        </div>
      </div>

      {/* Use Cases */}
      <div className="grid md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>🐛 Debugging</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              QA extracts 100 users + related orders. Masks PII. Shares ephemeral DB with dev team.
            </CardDescription>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>🎬 Demos</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              PM creates writable sandbox with synthetic data. Adds demo products. Promotes snapshot for reuse.
            </CardDescription>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>🧪 Prototyping</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Data scientist extracts stratified sample. Exports to Parquet. Iterates locally without hammering prod.
            </CardDescription>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}