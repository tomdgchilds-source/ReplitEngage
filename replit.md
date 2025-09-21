# A-SAFE ENGAGE Pre-Sales Enablement Tool

## Overview
A-SAFE ENGAGE is a B2B pre-sales enablement tool for A-SAFE's global sales teams, providing authenticated users access to product catalogs, an impact calculation tool, case studies, technical resources, and order management. The platform aims to be a comprehensive digital hub for safety barrier solutions, enhancing customer experience and streamlining operations. It supports A-SAFE's business vision by offering a robust online presence for their safety barrier solutions, with significant market potential in the B2B sector.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
- **Framework**: React 18 with TypeScript and Vite
- **UI Components**: shadcn/ui built on Radix UI
- **Styling**: Tailwind CSS with official A-SAFE Brand Guidelines 2023 colors (Pantone 7548 #FFC72C yellow, #000000 black)
- **State Management**: TanStack Query for server state
- **Routing**: Wouter
- **Forms**: React Hook Form with Zod validation
- **UI/UX Decisions**: Focus on A-SAFE brand consistency, clear product presentation, and intuitive navigation. Cart layout optimized for responsiveness.

### Backend
- **Runtime**: Node.js with Express.js
- **Database ORM**: Drizzle ORM with PostgreSQL dialect
- **Authentication**: Replit OIDC integration with session-based auth
- **Session Storage**: PostgreSQL-backed sessions
- **API Design**: RESTful JSON endpoints

### Database Design
- **Primary Database**: PostgreSQL with Neon serverless integration
- **Schema Management**: Drizzle migrations
- **Key Tables**: users, orders, products, case_studies, resources, faqs, impact_calculations, sessions
- **Authentication**: Integrated with Replit user management system

### Application Structure
- **Monorepo Layout**: Shared schema between client and server
- **Modularity**: Component-based architecture for React, modular route handlers for Express API.

### Security & Authentication
- **OIDC Integration**: Replit authentication with automatic user provisioning
- **Role-Based Access**: Customer and admin roles
- **Session Management**: Secure HTTP-only cookies with PostgreSQL persistence
- **Route Protection**: Authentication middleware

### Key Features
- **Product Catalog**: Filterable safety barrier products with real A-SAFE product data, specifications, and authentic imagery. Products display in ascending order by impact rating.
- **Impact Calculator**: PAS 13 methodology for kinetic energy calculations, providing product recommendations based on real impact ratings with safety margins. Quote requests automatically pull user data.
- **Case Studies**: Industry-specific examples with PDF downloads.
- **Resource Library**: Comprehensive technical documentation, certificates, installation guides, and BIM objects categorized by product lines.
- **FAQ Sharing System**: Professional PDF generation of customer-relevant FAQs with A-SAFE branding, shareable via email or WhatsApp. Filters out app-specific questions for customer-focused documentation.
- **Virtual Tour**: Direct link to A-SAFE's virtual product application space.
- **Order Management**: User order tracking and history.
- **Admin Panel**: Content management for products, resources, and case studies.
- **Profile Picture System**: Advanced image cropping and scaling for user profile pictures.
- **ForGuard Kerb Length Calculator**: Intelligent optimizer for calculating optimal combinations of 7 kerb lengths (1365mm-1965mm) to match total requirements, minimizing waste and joints.
- **Multi-Currency System**: Full currency conversion system supporting AED (default), SAR, GBP, USD, and EUR with live exchange rates from exchangerate-api.com. Includes 1-hour caching, fallback rates, and automatic price conversion throughout the application.
- **Cart Pricing System**: Sophisticated reciprocal discount commitment system with VAT calculation, delivery (9.6271916%), and installation costs (23.5679237%). Discount system available only in main cart/checkout, not individual product modals.
- **Discount System**: Updated exclusive supplier agreement discount to 12% with 24-month validity period.
- **Traffic Barrier Tiered Pricing**: Comprehensive quantity-based discounts for 21 traffic barrier products including pedestrian barriers, single/double traffic barriers, and ForGuard Kerb variants.

## External Dependencies

### Database Services
- **Neon Database**: Serverless PostgreSQL hosting
- **Drizzle ORM**: Type-safe database operations

### Authentication & Session Management
- **Replit Auth**: OIDC provider for user authentication
- **OpenID Client**: Standards-compliant authentication flow
- **Express Session**: Session middleware

### File Storage & CDN
- **Google Cloud Storage**: File uploads and static asset hosting
- **Uppy**: File upload handling

### UI & Styling
- **Radix UI**: Headless component primitives
- **Tailwind CSS**: Utility-first styling framework
- **Lucide React**: Icon library

### Development & Build Tools
- **Vite**: Fast build tool and development server
- **TypeScript**: Type safety
- **ESBuild**: Server-side bundling
- **PostCSS**: CSS processing

### Communication
- **WhatsApp Business**: Integrated chat support button
- **Email Integration**: Contact form submissions and notifications
- **Slack Integration**: Bidirectional order management communication with team notifications, status updates, and complete audit trail

## Recent Changes
- **September 2025**: Implemented comprehensive Slack integration for order management with bidirectional communication, webhook endpoints, and admin configuration panel
- **September 2025**: Added communication_logs table to database for tracking all Slack interactions and order updates
- **September 2025**: Implemented comprehensive tiered pricing system for all 21 traffic barrier products with quantity-based discounts (1-2 units standard, 2-10 units 10% off, 10-20 units 20% off, 20+ units 30% off)
- **September 2025**: Created ForGuard Kerb Length Calculator with dynamic programming algorithm to optimize kerb combinations, minimizing joints and waste for any total length requirement
- **September 2025**: Fixed critical cart error preventing products with reference images from being added, resolved JSON parsing issues for referenceImages and calculationContext fields
- **January 2025**: Transformed site survey into complete sales workflow system: fixed image display to show full thumbnails, added Build Project functionality to transfer survey data directly to cart with quantities, implemented auto-save drafts when starting new projects, enhanced PDF generation with executive summary and professional layout for customer presentations
- **January 2025**: Integrated all 5 project start methods to flow seamlessly through unified project cart: Site Survey (Build Project), Impact Calculator (Build from Calculation), Solution Finder (Build from Solutions), Layout Drawing (Transfer to Cart), and Browse Products (direct add), with source badges showing origin of each item
- **January 2025**: Added intuitive drawing renaming functionality across all touchpoints: editable filename preview during upload, inline click-to-edit in drawing lists with pencil icons and hover effects, enhanced title editing in markup editor with persistent visual cues and purple theming
- **January 2025**: Enhanced Layout Drawing markup tool with scale-independent marker numbers (16px base) that remain readable at all zoom levels, performance optimizations with render quality states and debouncing, and length validation with red highlighting for mismatches between drawn barriers and product specifications
- **January 2025**: Expanded Start New Project page to 5-option grid layout adding "Layout Drawing" with purple accent, enabling direct access to floor plan markup tools with full product catalog integration from cart
- **January 2025**: Fixed critical cart issues: added missing pricingType field to prevent 500 errors, corrected delivery/installation toggle defaults to always show "Yes" initially
- **January 2025**: Fixed critical PDF text cutoff issue with custom text wrapping solution: implemented sanitizeText() to handle special characters, getTextWidthMm() for accurate measurement, wrapText() for guaranteed line breaking, replaced all jsPDF maxWidth usage (known bug), reduced text width to 140mm with 135mm safe zone, programmatic yellow circle logo, UAE office footer on every page (Office 220, Building A5, Dubai South Business Park, +971 (4)8842 422)
- **January 2025**: Redesigned Start New Project page with simplified grid layout matching dashboard design pattern for improved user experience
- **January 2025**: Fixed product category filters (Cold Storage Protection, Charging Unit Protection, Wall Protection) to properly display relevant products using enhanced query logic
- **January 2025**: Fixed iFlex Slide Gate products to display price range for its 3 variants with proper grouping logic
- **January 2025**: Completely overhauled Resources section with proper resource type categorization, accurate filtering counts, enhanced search functionality including product categories, and improved dark mode styling
- **January 2025**: Added resource_type column to database schema for better resource organization, categorizing 52 resources into Technical Specifications (28), Installation Guides (23), Video Guides (3), and Certificates (1)
- **January 2025**: Significantly enhanced company logo discovery system with intelligent fuzzy matching using Levenshtein distance algorithm, supporting 150+ companies across logistics, airlines, food manufacturers, and e-commerce sectors
- **January 2025**: Fixed dark mode issues in dashboard badges and loading spinners for better visibility and contrast
- **September 2025**: Enhanced mobile haptic feedback support with cross-platform compatibility for iOS and Android devices
- **September 2025**: Improved mobile responsiveness across all pages with optimized touch interfaces and dynamic layouts
- **September 2025**: Added comprehensive mobile device detection and fallback haptic mechanisms for better user experience
- **August 2025**: Applied official A-SAFE Brand Guidelines 2023 with exact color specifications (#FFC72C yellow, #000000 black), professional typography matching asafe.com, and sleek design aesthetic
- **August 2025**: Updated all components to use official A-SAFE branding for professional business appearance and high contrast readability
- **August 2025**: Enhanced brand consistency throughout application with official A-SAFE brand identity