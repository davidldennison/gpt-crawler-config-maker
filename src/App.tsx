import { useState } from 'react'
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
import { 
  Download, 
  CheckCircle, 
  Warning, 
  Copy, 
  ArrowSquareOut,
  Globe,
  Gear,
  FileText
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

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold tracking-tight mb-3">
            GPT-Crawler Config Generator
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Generate ready-to-use configuration files for GPT-Crawler with step-by-step setup instructions
          </p>
        </div>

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

                <Button
                  onClick={generateConfig}
                  disabled={!isValidUrl}
                  className="w-full"
                  size="lg"
                >
                  <Gear className="h-4 w-4 mr-2" />
                  Generate Configuration
                </Button>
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

          {/* Results and Instructions */}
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

            <Card>
              <CardHeader>
                <CardTitle>Setup Instructions</CardTitle>
                <CardDescription>
                  Follow these steps to use your generated configuration
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <Badge variant="outline" className="mt-0.5">1</Badge>
                    <div className="space-y-1">
                      <p className="font-medium">Clone GPT-Crawler</p>
                      <code className="block bg-muted px-3 py-2 rounded text-xs font-mono">
                        git clone https://github.com/BuilderIO/gpt-crawler.git
                      </code>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Badge variant="outline" className="mt-0.5">2</Badge>
                    <div className="space-y-1">
                      <p className="font-medium">Install dependencies</p>
                      <code className="block bg-muted px-3 py-2 rounded text-xs font-mono">
                        cd gpt-crawler && npm install
                      </code>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Badge variant="outline" className="mt-0.5">3</Badge>
                    <div className="space-y-1">
                      <p className="font-medium">Replace config file</p>
                      <p className="text-sm text-muted-foreground">
                        Replace the default <code className="bg-muted px-1 rounded">config.ts</code> with your downloaded file
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Badge variant="outline" className="mt-0.5">4</Badge>
                    <div className="space-y-1">
                      <p className="font-medium">Run the crawler</p>
                      <code className="block bg-muted px-3 py-2 rounded text-xs font-mono">
                        npm start
                      </code>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Badge variant="outline" className="mt-0.5">5</Badge>
                    <div className="space-y-1">
                      <p className="font-medium">Get your results</p>
                      <p className="text-sm text-muted-foreground">
                        Find your crawled data in <code className="bg-muted px-1 rounded">{outputFileName}.json</code>
                      </p>
                    </div>
                  </div>
                </div>

                <Separator />

                <Alert>
                  <Warning className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Note:</strong> GPT-Crawler runs locally on your machine. This tool only generates the configuration file - you'll need to run the actual crawler yourself.
                  </AlertDescription>
                </Alert>

                <div className="flex items-center gap-2 text-sm">
                  <span>Need help?</span>
                  <Button
                    variant="link"
                    size="sm"
                    className="p-0 h-auto"
                    onClick={() => window.open('https://github.com/BuilderIO/gpt-crawler', '_blank')}
                  >
                    View Documentation
                    <ArrowSquareOut className="h-3 w-3 ml-1" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      <Toaster />
    </div>
  )
}

export default App