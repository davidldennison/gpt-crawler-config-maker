# GPT-Crawler Config Generator

A streamlined tool that generates GPT-Crawler configuration files and provides step-by-step instructions for local execution.

**Experience Qualities**: 
1. **Efficient** - Quickly generate configurations without manual JSON editing
2. **Clear** - Provide transparent setup instructions and file previews  
3. **Professional** - Clean interface that inspires confidence in technical workflows

**Complexity Level**: Light Application (multiple features with basic state)
- Handles form inputs, file generation, and provides educational content about GPT-Crawler setup

## Essential Features

**URL Input & Validation**
- Functionality: Accept and validate website URLs for crawling
- Purpose: Ensure users provide properly formatted URLs that GPT-Crawler can process
- Trigger: User types in the URL input field
- Progression: Input URL → Real-time validation → Visual feedback → Enable configuration
- Success criteria: Valid URLs show green checkmark, invalid ones show helpful error messages

**Configuration Builder**
- Functionality: Generate customized GPT-Crawler config.ts files based on user preferences
- Purpose: Eliminate manual JSON editing and reduce configuration errors
- Trigger: User completes URL input and clicks "Generate Config"
- Progression: Form submission → Process inputs → Generate config object → Display preview → Enable download
- Success criteria: Produces valid TypeScript config file that works with GPT-Crawler

**File Download**
- Functionality: Allow users to download generated configuration files
- Purpose: Provide ready-to-use files for local GPT-Crawler setup
- Trigger: User clicks download button after config generation
- Progression: Click download → Generate file blob → Trigger browser download → Show success message
- Success criteria: Downloads proper config.ts file with correct syntax and user's settings

**Setup Instructions**
- Functionality: Display step-by-step instructions for using the generated config
- Purpose: Guide users through the complete GPT-Crawler workflow
- Trigger: Config generation completes
- Progression: Config ready → Show instructions panel → Copy commands → Link to documentation
- Success criteria: Users understand next steps and can successfully run GPT-Crawler locally

## Edge Case Handling

- **Invalid URLs**: Show specific error messages for malformed, unreachable, or restricted URLs
- **Empty Form**: Disable generation button and show validation hints when required fields are missing
- **Large Sites**: Warn users about crawling large sites and provide guidance on selectors and limits
- **Download Failures**: Retry mechanism and fallback to copy-to-clipboard functionality
- **Mobile Usage**: Responsive design that works on mobile devices despite being a developer tool

## Design Direction

The design should feel professional and developer-focused - clean, minimal, and trustworthy like developer tools from companies like Vercel or Linear, with emphasis on clarity and efficiency over visual flourishes.

## Color Selection

Complementary (opposite colors) - Using a blue/orange pairing to create clear visual hierarchy between primary actions and secondary information.

- **Primary Color**: Deep Blue (oklch(0.45 0.15 240)) - Communicates trust and technical professionalism
- **Secondary Colors**: Light Gray (oklch(0.96 0.01 240)) for backgrounds, Medium Gray (oklch(0.65 0.02 240)) for secondary text
- **Accent Color**: Warm Orange (oklch(0.65 0.18 40)) - Attention-grabbing highlight for download buttons and success states
- **Foreground/Background Pairings**: 
  - Background White (oklch(1 0 0)): Dark Gray text (oklch(0.2 0.01 240)) - Ratio 12.6:1 ✓
  - Primary Blue (oklch(0.45 0.15 240)): White text (oklch(1 0 0)) - Ratio 8.2:1 ✓
  - Accent Orange (oklch(0.65 0.18 40)): White text (oklch(1 0 0)) - Ratio 4.8:1 ✓
  - Card Light Gray (oklch(0.98 0.005 240)): Dark Gray text (oklch(0.2 0.01 240)) - Ratio 11.8:1 ✓

## Font Selection

Use Inter for its excellent technical readability and modern developer tool aesthetic, conveying precision and clarity.

- **Typographic Hierarchy**: 
  - H1 (App Title): Inter Bold/32px/tight letter spacing
  - H2 (Section Headers): Inter SemiBold/24px/normal spacing  
  - H3 (Subsections): Inter Medium/18px/normal spacing
  - Body Text: Inter Regular/16px/relaxed line height
  - Code/Config: JetBrains Mono/14px/monospace for technical content
  - Labels: Inter Medium/14px/tight spacing

## Animations

Subtle functionality-focused animations that guide attention and provide feedback without distracting from the technical workflow.

- **Purposeful Meaning**: Smooth transitions communicate system state changes and guide users through the configuration process
- **Hierarchy of Movement**: Form validation gets immediate micro-animations, file generation shows progress, download actions get satisfying completion feedback

## Component Selection

- **Components**: 
  - Card components for config preview and instructions sections
  - Input with validation states for URL entry
  - Button variants (primary for generate, accent for download)
  - Alert components for validation messages and warnings
  - Badge components for status indicators
  - Separator for visual organization
  - Textarea for config preview with syntax highlighting

- **Customizations**: 
  - Code preview component with syntax highlighting
  - File download component with progress indication
  - Custom validation message styling

- **States**: 
  - Input: Default, focused, valid (green border), invalid (red border), disabled
  - Buttons: Default, hover (subtle lift), active (pressed), loading (spinner), disabled
  - Cards: Default, highlighted (for active config preview)

- **Icon Selection**: 
  - Download icon for file downloads
  - CheckCircle for validation success
  - AlertCircle for warnings and errors
  - Copy icon for clipboard actions
  - ExternalLink for documentation links

- **Spacing**: Consistent 4-unit (1rem) spacing system with 2-unit gaps for related elements, 6-unit separation between major sections

- **Mobile**: 
  - Single column layout on mobile with full-width cards
  - Larger touch targets for buttons (min 44px)
  - Collapsible instruction sections
  - Sticky download button on mobile for easy access