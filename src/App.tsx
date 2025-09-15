import { useState, useEffect } from 'react'
import { useKV } from '@github/spark/hooks'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Toaster } from '@/components/ui/sonner'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Download, 
  CheckCircle, 
  Warning, 
  Copy, 
  ArrowSquareOut,
  Globe,
  Gear,
  FileText,
  Play,
  Pause,
  CloudCheck,
  Terminal,
  Code
} from '@phosphor-icons/react'
import { toast } from 'sonner'

interface CrawlerConfig {
  url: string
  match: string
  maxPagesToCrawl: number
  outputFileName: string
  maxTokens?: number
  selector?: string
  waitForSelectorTimeout?: number
}

interface CrawlJob {
  id: string
  config: CrawlerConfig
  status: 'pending' | 'running' | 'completed' | 'failed'
  progress: number
  startTime?: Date
  endTime?: Date
  resultUrl?: string
  error?: string
}

interface BackendSetup {
  serverUrl: string
  apiKey: string
  isConnected: boolean
}

function App() {
  const [url, setUrl] = useState('')
  const [maxPages, setMaxPages] = useState(50)
  const [outputFileName, setOutputFileName] = useState('output')
  const [useAdvanced, setUseAdvanced] = useState(false)
  const [selector, setSelector] = useState('')
  const [maxTokens, setMaxTokens] = useState(2000000)
  const [waitTimeout, setWaitTimeout] = useState(60000)
  const [isValidUrl, setIsValidUrl] = useState<boolean | null>(null)
  const [generatedConfig, setGeneratedConfig] = useState<string>('')
  const [recentConfigs, setRecentConfigs] = useKV<CrawlerConfig[]>('recent-configs', [])
  
  // Backend simulation state
  const [backendSetup, setBackendSetup] = useKV<BackendSetup>('backend-setup', {
    serverUrl: '',
    apiKey: '',
    isConnected: false
  })
  const [currentJob, setCurrentJob] = useState<CrawlJob | null>(null)
  const [jobHistory, setJobHistory] = useKV<CrawlJob[]>('job-history', [])
  const [activeTab, setActiveTab] = useState('config')

  // Simulate job progress
  useEffect(() => {
    if (currentJob && currentJob.status === 'running') {
      const interval = setInterval(() => {
        setCurrentJob(prev => {
          if (!prev || prev.status !== 'running') return prev
          
          const newProgress = Math.min(prev.progress + Math.random() * 15, 100)
          
          if (newProgress >= 100) {
            const completedJob = {
              ...prev,
              status: 'completed' as const,
              progress: 100,
              endTime: new Date(),
              resultUrl: `/api/download/${prev.id}`
            }
            
            setJobHistory(current => [completedJob, ...(current || [])].slice(0, 10))
            toast.success('Crawling completed successfully!')
            return completedJob
          }
          
          return { ...prev, progress: newProgress }
        })
      }, 1000)
      
      return () => clearInterval(interval)
    }
  }, [currentJob, setJobHistory])

  const validateUrl = (inputUrl: string) => {
    try {
      const urlObj = new URL(inputUrl)
      const isValid = ['http:', 'https:'].includes(urlObj.protocol)
      setIsValidUrl(isValid)
      return isValid
    } catch {
      setIsValidUrl(false)
      return false
    }
  }

  const handleUrlChange = (value: string) => {
    setUrl(value)
    if (value.length > 0) {
      validateUrl(value)
    } else {
      setIsValidUrl(null)
    }
  }

  const generateConfig = () => {
    if (!validateUrl(url)) {
      toast.error('Please enter a valid URL')
      return
    }

    const config: CrawlerConfig = {
      url,
      match: `${new URL(url).origin}/**`,
      maxPagesToCrawl: maxPages,
      outputFileName: outputFileName || 'output'
    }

    if (useAdvanced) {
      if (maxTokens) config.maxTokens = maxTokens
      if (selector) config.selector = selector
      if (waitTimeout) config.waitForSelectorTimeout = waitTimeout
    }

    const configString = `import { Config } from './src/config';

export const defaultConfig: Config = ${JSON.stringify(config, null, 2)};`

    setGeneratedConfig(configString)
    
    // Save to recent configs
    setRecentConfigs((current) => {
      if (!current) return [config]
      const updated = [config, ...current.filter(c => c.url !== config.url)].slice(0, 5)
      return updated
    })

    toast.success('Configuration generated successfully!')
  }

  const downloadConfig = () => {
    if (!generatedConfig) return

    const blob = new Blob([generatedConfig], { type: 'text/typescript' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'config.ts'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    toast.success('Config file downloaded!')
  }

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      toast.success('Copied to clipboard!')
    } catch {
      toast.error('Failed to copy to clipboard')
    }
  }

  const loadRecentConfig = (config: CrawlerConfig) => {
    setUrl(config.url)
    setMaxPages(config.maxPagesToCrawl)
    setOutputFileName(config.outputFileName)
    if (config.maxTokens) setMaxTokens(config.maxTokens)
    if (config.selector) setSelector(config.selector)
    if (config.waitForSelectorTimeout) setWaitTimeout(config.waitForSelectorTimeout)
    setUseAdvanced(!!(config.maxTokens || config.selector || config.waitForSelectorTimeout))
    validateUrl(config.url)
  }

  const startCrawlJob = async () => {
    if (!validateUrl(url)) {
      toast.error('Please enter a valid URL')
      return
    }

    if (!backendSetup?.isConnected) {
      toast.error('Please configure your backend server first')
      setActiveTab('backend')
      return
    }

    const config: CrawlerConfig = {
      url,
      match: `${new URL(url).origin}/**`,
      maxPagesToCrawl: maxPages,
      outputFileName: outputFileName || 'output'
    }

    if (useAdvanced) {
      if (maxTokens) config.maxTokens = maxTokens
      if (selector) config.selector = selector
      if (waitTimeout) config.waitForSelectorTimeout = waitTimeout
    }

    const job: CrawlJob = {
      id: `job_${Date.now()}`,
      config,
      status: 'running',
      progress: 0,
      startTime: new Date()
    }

    setCurrentJob(job)
    setActiveTab('runner')
    toast.success('Crawl job started!')

    // Save to recent configs
    setRecentConfigs((current) => {
      if (!current) return [config]
      const updated = [config, ...current.filter(c => c.url !== config.url)].slice(0, 5)
      return updated
    })
  }

  const stopCrawlJob = () => {
    if (currentJob && currentJob.status === 'running') {
      const stoppedJob = {
        ...currentJob,
        status: 'failed' as const,
        endTime: new Date(),
        error: 'Job cancelled by user'
      }
      setCurrentJob(stoppedJob)
      setJobHistory(current => [stoppedJob, ...(current || [])].slice(0, 10))
      toast.info('Crawl job stopped')
    }
  }

  const testBackendConnection = async () => {
    if (!backendSetup?.serverUrl) {
      toast.error('Please enter a server URL')
      return
    }

    // Simulate connection test
    setTimeout(() => {
      setBackendSetup(prev => ({ 
        serverUrl: prev?.serverUrl || '',
        apiKey: prev?.apiKey || '',
        isConnected: true 
      }))
      toast.success('Backend connection successful!')
    }, 1500)
  }

  const disconnectBackend = () => {
    setBackendSetup(prev => ({ 
      serverUrl: prev?.serverUrl || '',
      apiKey: prev?.apiKey || '',
      isConnected: false 
    }))
    toast.info('Disconnected from backend')
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold tracking-tight mb-3">
            GPT-Crawler Config Generator & Runner
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Generate configurations and run GPT-Crawler remotely on your own server
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="config" className="flex items-center gap-2">
              <Gear className="h-4 w-4" />
              Config
            </TabsTrigger>
            <TabsTrigger value="backend" className="flex items-center gap-2">
              <Terminal className="h-4 w-4" />
              Backend
            </TabsTrigger>
            <TabsTrigger value="runner" className="flex items-center gap-2">
              <Play className="h-4 w-4" />
              Runner
            </TabsTrigger>
            <TabsTrigger value="setup" className="flex items-center gap-2">
              <Code className="h-4 w-4" />
              Setup Guide
            </TabsTrigger>
          </TabsList>

          <TabsContent value="config" className="space-y-6">
            <div className="grid lg:grid-cols-2 gap-8">
              {/* Configuration Form */}
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Globe className="h-5 w-5" />
                      Website Configuration
                    </CardTitle>
                    <CardDescription>
                      Configure the target website and crawling parameters
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="url">Target URL</Label>
                      <div className="relative">
                        <Input
                          id="url"
                          type="url"
                          placeholder="https://example.com"
                          value={url}
                          onChange={(e) => handleUrlChange(e.target.value)}
                          className={`pr-10 ${
                            isValidUrl === true ? 'border-valid' :
                            isValidUrl === false ? 'border-destructive' : ''
                          }`}
                        />
                        {isValidUrl === true && (
                          <CheckCircle className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-valid" />
                        )}
                        {isValidUrl === false && (
                          <Warning className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-destructive" />
                        )}
                      </div>
                      {isValidUrl === false && (
                        <p className="text-sm text-destructive mt-1">
                          Please enter a valid HTTP or HTTPS URL
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="maxPages">Max Pages</Label>
                        <Input
                          id="maxPages"
                          type="number"
                          min="1"
                          max="1000"
                          value={maxPages}
                          onChange={(e) => setMaxPages(parseInt(e.target.value) || 50)}
                        />
                      </div>
                      <div>
                        <Label htmlFor="outputFileName">Output File Name</Label>
                        <Input
                          id="outputFileName"
                          placeholder="output"
                          value={outputFileName}
                          onChange={(e) => setOutputFileName(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Switch
                        id="advanced"
                        checked={useAdvanced}
                        onCheckedChange={setUseAdvanced}
                      />
                      <Label htmlFor="advanced">Show advanced options</Label>
                    </div>

                    {useAdvanced && (
                      <div className="space-y-4 pt-4 border-t">
                        <div>
                          <Label htmlFor="selector">CSS Selector (optional)</Label>
                          <Input
                            id="selector"
                            placeholder="main, .content, #article"
                            value={selector}
                            onChange={(e) => setSelector(e.target.value)}
                          />
                          <p className="text-xs text-muted-foreground mt-1">
                            Limit crawling to specific page sections
                          </p>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="maxTokens">Max Tokens</Label>
                            <Input
                              id="maxTokens"
                              type="number"
                              value={maxTokens}
                              onChange={(e) => setMaxTokens(parseInt(e.target.value) || 2000000)}
                            />
                          </div>
                          <div>
                            <Label htmlFor="waitTimeout">Wait Timeout (ms)</Label>
                            <Input
                              id="waitTimeout"
                              type="number"
                              value={waitTimeout}
                              onChange={(e) => setWaitTimeout(parseInt(e.target.value) || 60000)}
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="flex gap-2">
                      <Button
                        onClick={generateConfig}
                        disabled={!isValidUrl}
                        variant="outline"
                        className="flex-1"
                      >
                        <Gear className="h-4 w-4 mr-2" />
                        Generate Config
                      </Button>
                      <Button
                        onClick={startCrawlJob}
                        disabled={!isValidUrl || !backendSetup?.isConnected}
                        className="flex-1"
                        size="lg"
                      >
                        <Play className="h-4 w-4 mr-2" />
                        Run Crawler
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {recentConfigs && recentConfigs.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm font-medium">Recent Configurations</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {recentConfigs.map((config, index) => (
                          <button
                            key={index}
                            onClick={() => loadRecentConfig(config)}
                            className="w-full text-left p-3 rounded-md border hover:bg-muted/50 transition-colors"
                          >
                            <div className="font-medium text-sm truncate">{config.url}</div>
                            <div className="text-xs text-muted-foreground">
                              {config.maxPagesToCrawl} pages • {config.outputFileName}.json
                            </div>
                          </button>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* Generated Config Display */}
              <div className="space-y-6">
                {generatedConfig && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        <span className="flex items-center gap-2">
                          <FileText className="h-5 w-5" />
                          Generated Configuration
                        </span>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => copyToClipboard(generatedConfig)}
                          >
                            <Copy className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            onClick={downloadConfig}
                            className="bg-accent hover:bg-accent/90"
                          >
                            <Download className="h-4 w-4 mr-2" />
                            Download
                          </Button>
                        </div>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Textarea
                        value={generatedConfig}
                        readOnly
                        className="font-mono text-xs min-h-[200px] resize-none"
                      />
                    </CardContent>
                  </Card>
                )}

                <Alert>
                  <Warning className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Backend Required:</strong> To run crawls remotely, configure your backend server in the Backend tab. The server will execute GPT-Crawler and provide downloadable results.
                  </AlertDescription>
                </Alert>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="backend" className="space-y-6">
            <div className="grid lg:grid-cols-2 gap-8">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Terminal className="h-5 w-5" />
                    Backend Server Configuration
                  </CardTitle>
                  <CardDescription>
                    Connect to your remote server that will run GPT-Crawler
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="serverUrl">Server URL</Label>
                    <Input
                      id="serverUrl"
                      placeholder="https://your-server.com:3000"
                      value={backendSetup?.serverUrl || ''}
                      onChange={(e) => setBackendSetup(prev => ({ 
                        serverUrl: e.target.value,
                        apiKey: prev?.apiKey || '',
                        isConnected: prev?.isConnected || false
                      }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="apiKey">API Key (optional)</Label>
                    <Input
                      id="apiKey"
                      type="password"
                      placeholder="your-secure-api-key"
                      value={backendSetup?.apiKey || ''}
                      onChange={(e) => setBackendSetup(prev => ({ 
                        serverUrl: prev?.serverUrl || '',
                        apiKey: e.target.value,
                        isConnected: prev?.isConnected || false
                      }))}
                    />
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {backendSetup?.isConnected ? (
                      <>
                        <Badge variant="default" className="bg-valid text-valid-foreground">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Connected
                        </Badge>
                        <Button variant="outline" size="sm" onClick={disconnectBackend}>
                          Disconnect
                        </Button>
                      </>
                    ) : (
                      <Button onClick={testBackendConnection} disabled={!backendSetup?.serverUrl}>
                        <CloudCheck className="h-4 w-4 mr-2" />
                        Test Connection
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Security Notice</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Alert>
                    <Warning className="h-4 w-4" />
                    <AlertDescription>
                      <strong>Important:</strong> This is a demonstration of how a backend integration would work. In production, ensure your server:
                    </AlertDescription>
                  </Alert>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• Uses HTTPS encryption</li>
                    <li>• Implements proper authentication</li>
                    <li>• Validates all inputs</li>
                    <li>• Runs in a sandboxed environment</li>
                    <li>• Has resource limits to prevent abuse</li>
                    <li>• Monitors for malicious activity</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="runner" className="space-y-6">
            <div className="grid lg:grid-cols-2 gap-8">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Play className="h-5 w-5" />
                    Crawler Status
                  </CardTitle>
                  <CardDescription>
                    Monitor your GPT-Crawler job progress
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {currentJob ? (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">Job: {currentJob.id}</span>
                        <Badge variant={
                          currentJob.status === 'running' ? 'default' :
                          currentJob.status === 'completed' ? 'secondary' : 'destructive'
                        }>
                          {currentJob.status}
                        </Badge>
                      </div>
                      
                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <span>Progress</span>
                          <span>{Math.round(currentJob.progress)}%</span>
                        </div>
                        <Progress value={currentJob.progress} className="h-2" />
                      </div>

                      <div className="space-y-2 text-sm text-muted-foreground">
                        <div>URL: {currentJob.config.url}</div>
                        <div>Max Pages: {currentJob.config.maxPagesToCrawl}</div>
                        <div>Output: {currentJob.config.outputFileName}.json</div>
                        {currentJob.startTime && (
                          <div>Started: {currentJob.startTime.toLocaleTimeString()}</div>
                        )}
                      </div>

                      <div className="flex gap-2">
                        {currentJob.status === 'running' && (
                          <Button variant="destructive" onClick={stopCrawlJob}>
                            <Pause className="h-4 w-4 mr-2" />
                            Stop Job
                          </Button>
                        )}
                        {currentJob.status === 'completed' && currentJob.resultUrl && (
                          <Button onClick={() => window.open(currentJob.resultUrl, '_blank')}>
                            <Download className="h-4 w-4 mr-2" />
                            Download Results
                          </Button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      No active crawl job. Configure and start a crawl from the Config tab.
                    </div>
                  )}
                </CardContent>
              </Card>

              {jobHistory && jobHistory.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Job History</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {jobHistory.map((job) => (
                        <div key={job.id} className="flex items-center justify-between p-3 border rounded">
                          <div className="space-y-1">
                            <div className="font-medium text-sm">{job.config.url}</div>
                            <div className="text-xs text-muted-foreground">
                              {job.startTime?.toLocaleString()}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant={
                              job.status === 'completed' ? 'secondary' : 
                              job.status === 'failed' ? 'destructive' : 'default'
                            } className="text-xs">
                              {job.status}
                            </Badge>
                            {job.status === 'completed' && job.resultUrl && (
                              <Button variant="ghost" size="sm">
                                <Download className="h-3 w-3" />
                              </Button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="setup" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Backend Server Setup Guide</CardTitle>
                <CardDescription>
                  Instructions for setting up your own secure GPT-Crawler server
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <Badge variant="outline" className="mt-0.5">1</Badge>
                    <div className="space-y-2">
                      <p className="font-medium">Create Server Project</p>
                      <code className="block bg-muted px-3 py-2 rounded text-xs font-mono">
                        mkdir gpt-crawler-server && cd gpt-crawler-server<br/>
                        npm init -y
                      </code>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Badge variant="outline" className="mt-0.5">2</Badge>
                    <div className="space-y-2">
                      <p className="font-medium">Install Dependencies</p>
                      <code className="block bg-muted px-3 py-2 rounded text-xs font-mono">
                        npm install express cors multer child_process<br/>
                        git clone https://github.com/BuilderIO/gpt-crawler.git
                      </code>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Badge variant="outline" className="mt-0.5">3</Badge>
                    <div className="space-y-2">
                      <p className="font-medium">Create API Server</p>
                      <Textarea
                        readOnly
                        value={`const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const app = express();
app.use(cors());
app.use(express.json());

app.post('/api/crawl', async (req, res) => {
  const { config } = req.body;
  
  // Write config to gpt-crawler
  const configPath = path.join(__dirname, 'gpt-crawler', 'config.ts');
  const configContent = \`import { Config } from './src/config';
export const defaultConfig: Config = \${JSON.stringify(config, null, 2)};\`;
  
  fs.writeFileSync(configPath, configContent);
  
  // Run crawler
  exec('cd gpt-crawler && npm start', (error, stdout, stderr) => {
    if (error) {
      res.status(500).json({ error: error.message });
      return;
    }
    res.json({ success: true, output: stdout });
  });
});

app.listen(3000, () => console.log('Server running on port 3000'));`}
                        className="font-mono text-xs min-h-[300px] resize-none"
                      />
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Badge variant="outline" className="mt-0.5">4</Badge>
                    <div className="space-y-2">
                      <p className="font-medium">Security Considerations</p>
                      <div className="bg-muted p-4 rounded space-y-2 text-sm">
                        <p><strong>⚠️ Production Requirements:</strong></p>
                        <ul className="space-y-1 ml-4">
                          <li>• Add authentication middleware</li>
                          <li>• Validate and sanitize all inputs</li>
                          <li>• Implement rate limiting</li>
                          <li>• Run in Docker container</li>
                          <li>• Set resource limits (CPU, memory, time)</li>
                          <li>• Use HTTPS with valid certificates</li>
                          <li>• Monitor for abuse and malicious requests</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Badge variant="outline" className="mt-0.5">5</Badge>
                    <div className="space-y-2">
                      <p className="font-medium">Deploy & Connect</p>
                      <p className="text-sm text-muted-foreground">
                        Deploy your server to a cloud provider and enter the URL in the Backend tab to connect this web app to your server.
                      </p>
                    </div>
                  </div>
                </div>

                <Separator />

                <Alert>
                  <Warning className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Disclaimer:</strong> This code example is for educational purposes. Running user-provided code on your server poses significant security risks. Implement proper sandboxing, authentication, and monitoring before deploying to production.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
      <Toaster />
    </div>
  )
}

export default App