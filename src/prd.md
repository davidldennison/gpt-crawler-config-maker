# GPT-Crawler Config Generator & Backend Runner

## Core Purpose & Success
- **Mission Statement**: Enable users to generate GPT-Crawler configurations and optionally run crawling jobs remotely through a secure backend server integration.
- **Success Indicators**: Users can successfully generate valid config files, connect to backend servers, monitor crawl progress, and download results without security concerns.
- **Experience Qualities**: Professional, secure, and intuitive workflow for both technical and non-technical users.

## Project Classification & Approach
- **Complexity Level**: Light Application (multiple features with backend integration and job monitoring)
- **Primary User Activity**: Creating configurations and managing remote crawling operations

## Thought Process for Feature Selection
- **Core Problem Analysis**: Users need an easy way to generate GPT-Crawler configs and run them remotely without manual server setup
- **User Context**: Developers and content creators who want to crawl websites for AI training data
- **Critical Path**: Configure → Connect to Backend → Run Crawler → Monitor Progress → Download Results
- **Key Moments**: Backend connection validation, real-time progress tracking, secure job execution

## Essential Features

### Configuration Generator
- **What it does**: Creates properly formatted TypeScript config files for GPT-Crawler
- **Why it matters**: Eliminates manual config creation and reduces errors
- **Success criteria**: Generated configs work with GPT-Crawler without modification

### Backend Integration (Safe Simulation)
- **What it does**: Demonstrates how to connect to a remote server that runs GPT-Crawler
- **Why it matters**: Shows the workflow for remote execution while maintaining security
- **Success criteria**: Clear understanding of backend requirements and security considerations

### Job Monitoring
- **What it does**: Tracks crawling progress and job status with real-time updates
- **Why it matters**: Users need visibility into long-running processes
- **Success criteria**: Accurate progress indication and status management

### Security Guidelines
- **What it does**: Provides comprehensive security requirements for production deployment
- **Why it matters**: Running code remotely requires strict security measures
- **Success criteria**: Users understand security risks and implementation requirements

## Design Direction

### Visual Tone & Identity
- **Emotional Response**: Professional confidence with developer-focused clarity
- **Design Personality**: Clean, technical, trustworthy with subtle modern touches
- **Visual Metaphors**: Command-line aesthetics, server infrastructure, data processing
- **Simplicity Spectrum**: Balanced interface - functional but not overwhelming

### Color Strategy
- **Color Scheme Type**: Monochromatic with strategic accent colors
- **Primary Color**: Deep blue (oklch(0.45 0.15 240)) - represents stability and technology
- **Secondary Colors**: Neutral grays for supporting elements
- **Accent Color**: Warm orange (oklch(0.65 0.18 40)) - for actions and highlights
- **Color Psychology**: Blue conveys trust and technical competence, orange adds energy for actions
- **Color Accessibility**: WCAG AA compliant with 4.5:1+ contrast ratios
- **Foreground/Background Pairings**: 
  - White text on primary blue
  - Dark blue text on light backgrounds
  - White text on orange accents
  - Muted text on secondary backgrounds

### Typography System
- **Font Pairing Strategy**: Inter for UI text, JetBrains Mono for code
- **Typographic Hierarchy**: Clear distinction between headings, body text, and code
- **Font Personality**: Technical precision with human readability
- **Readability Focus**: Generous line spacing, appropriate sizes for scanning
- **Typography Consistency**: Consistent weights and sizes across components
- **Which fonts**: Inter (400, 500, 600, 700) and JetBrains Mono (400, 500)
- **Legibility Check**: Both fonts are optimized for screen reading and code display

### Visual Hierarchy & Layout
- **Attention Direction**: Tabbed navigation guides users through workflow steps
- **White Space Philosophy**: Generous spacing to reduce cognitive load
- **Grid System**: CSS Grid for main layout, Flexbox for component arrangement
- **Responsive Approach**: Mobile-first with thoughtful desktop enhancements
- **Content Density**: Balanced information presentation without overwhelming

### Animations
- **Purposeful Meaning**: Subtle transitions reinforce workflow progression
- **Hierarchy of Movement**: Progress indicators and state changes get priority
- **Contextual Appropriateness**: Professional, understated animations that enhance rather than distract

### UI Elements & Component Selection
- **Component Usage**: Shadcn tabs for workflow, cards for content sections, alerts for security warnings
- **Component Customization**: Custom progress indicators and status badges
- **Component States**: Clear visual feedback for all interactive elements
- **Icon Selection**: Phosphor icons for technical clarity and consistency
- **Component Hierarchy**: Primary buttons for main actions, secondary for supporting tasks
- **Spacing System**: 4px base unit using Tailwind's spacing scale
- **Mobile Adaptation**: Stacked layouts on small screens, horizontal on desktop

### Visual Consistency Framework
- **Design System Approach**: Component-based design with consistent patterns
- **Style Guide Elements**: Color usage, typography scales, spacing rules
- **Visual Rhythm**: Consistent card layouts and content organization
- **Brand Alignment**: Technical professionalism with user-friendly touches

### Accessibility & Readability
- **Contrast Goal**: WCAG AA compliance minimum, AAA where possible for critical text

## Edge Cases & Problem Scenarios
- **Potential Obstacles**: Users may not understand backend security requirements
- **Edge Case Handling**: Clear warnings about production security needs
- **Technical Constraints**: Backend simulation prevents actual code execution

## Implementation Considerations
- **Scalability Needs**: Architecture supports real backend integration
- **Testing Focus**: Validate that generated configs work with actual GPT-Crawler
- **Critical Questions**: How do we balance ease of use with security awareness?

## Reflection
This approach balances the user's desire for remote execution with critical security considerations. By providing a safe simulation alongside comprehensive setup instructions, users get the workflow they want while understanding the security implications. The tabbed interface guides users through the complete process from configuration to deployment, making complex technical concepts accessible to various skill levels.