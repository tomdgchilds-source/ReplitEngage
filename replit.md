# A-SAFE ENGAGE Customer Portal

## Overview

A-SAFE ENGAGE is a comprehensive customer portal for A-SAFE's GCC region operations, serving as a B2B platform for safety barrier solutions. The application provides authenticated users with access to product catalogs, impact calculation tools, case studies, technical resources, and order management capabilities. Built as a full-stack TypeScript application, it features a React frontend with shadcn/ui components and an Express.js backend with PostgreSQL database integration.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite build system
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with A-SAFE brand colors (yellow primary, black/grey accents)
- **State Management**: TanStack Query for server state and caching
- **Routing**: Wouter for client-side routing
- **Forms**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Database ORM**: Drizzle ORM with PostgreSQL dialect
- **Authentication**: Replit OIDC integration with session-based auth
- **Session Storage**: PostgreSQL-backed sessions using connect-pg-simple
- **API Design**: RESTful endpoints with JSON responses

### Database Design
- **Primary Database**: PostgreSQL with Neon serverless integration
- **Schema Management**: Drizzle migrations in `/migrations` directory
- **Key Tables**: users, orders, products, case_studies, resources, faqs, impact_calculations, sessions
- **Authentication**: Integrated with Replit user management system

### Application Structure
- **Monorepo Layout**: Shared schema between client and server
- **Client Directory**: React application with component-based architecture
- **Server Directory**: Express API with modular route handlers
- **Shared Directory**: Common TypeScript types and database schema

### Security & Authentication
- **OIDC Integration**: Replit authentication with automatic user provisioning
- **Role-Based Access**: Customer and admin role differentiation
- **Session Management**: Secure HTTP-only cookies with PostgreSQL persistence
- **Route Protection**: Authentication middleware on protected endpoints

### Key Features
- **Product Catalog**: Filterable safety barrier products with real A-SAFE product data and specifications
- **Impact Calculator**: PAS 13 methodology for kinetic energy calculations
- **Case Studies**: Industry-specific implementation examples with PDF downloads
- **Resource Library**: Technical documentation, certificates, and installation guides
- **Virtual Tour**: Direct link to A-SAFE's virtual product application space
- **Order Management**: User order tracking and history
- **Admin Panel**: Content management for products, resources, and case studies

## Recent Updates (January 2025)
- **Real Product Integration**: Updated product catalog with comprehensive real A-SAFE products from their website
- **Virtual Tour Navigation**: Added dedicated navigation tab linking to A-SAFE's virtual product application space
- **Enhanced Product Data**: Integrated authentic product images, specifications, and impact ratings from A-SAFE website
- **Improved Categories**: Updated product categories to match A-SAFE's actual product lineup
- **Brand Alignment**: Ensured all product images and data sourced exclusively from A-SAFE website for brand consistency
- **Impact Calculator Enhancement**: Implemented comprehensive product recommendation system using real impact ratings (1,500J to 25,000J) with 20% safety margin calculation
- **Product Recommendations**: Calculator now provides accurate product suggestions based on PAS 13 calculations with detailed impact rating display
- **Enhanced Quote Requests**: Quote request emails now automatically pull authenticated user data (name, email, company) for professional sales inquiries
- **Search Button Implementation**: Added dedicated Search button to product filter section with manual trigger functionality and Enter key support
- **Product Image Audit Complete**: Systematically verified and updated all product images against A-SAFE website and PDF guide for 100% authentic content
- **Cold Storage Product Images**: Updated cold storage product lines with authentic A-SAFE cold storage specific images from webcdn.asafe.com
- **Broken Link Resolution**: Fixed mismatched product images and corrected broken CDN links using official A-SAFE image database
- **Dual-Purpose Product Integration**: Added eFlex Single Traffic+, iFlex Single Traffic+, and iFlex Double Traffic+ models to both pedestrian and traffic categories for dual-purpose applications
- **Enhanced Product Categorization**: Updated product filtering system to include dual-purpose models serving both pedestrian protection and traffic control functions
- **Product Image Display Fix**: Updated product image display to use object-contain instead of object-cover to prevent distortion in both product cards and detail views
- **Missing Products Added**: Added authentic cold storage variants, RackEnd+ barriers, height restrictors, and ground-level traffic barriers with correct A-SAFE imagery
- **Cart Functionality Restored**: Fixed add to cart issues with proper 0.2m meter increments and authentic AED pricing from official A-SAFE pricing document
- **Expanded Product Catalog**: Now includes 17 authentic A-SAFE products including specialized cold storage and warehouse protection solutions
- **Simplified Height Display**: Removed minimum height values, now displaying only maximum height for cleaner product specifications
- **Enhanced Joule Rating Format**: Added thousand separators (commas) to all impact ratings for improved readability (e.g., "41,000J")
- **Product Catalog Update**: Removed discontinued eFlex Double Traffic barrier from product database and pricing data following A-SAFE product line updates
- **Price Formatting Enhancement**: Implemented thousand comma separators across all price displays (cart, product cards, quotes, dashboard) for professional currency formatting
- **Product Catalog Reorganization**: Redistributed 15 products across 5 active categories with proper dual-purpose product entries in both traffic and pedestrian sections
- **Category Navigation Cleanup**: Removed redundant category overview blocks from products page since category filters are available in the filter dropdown
- **Product Ordering Enhancement**: Products now display in ascending order by impact rating (lowest to highest joule ratings) for better user experience
- **Database Authentication and Cleanup (January 2025)**: Conducted comprehensive verification against official A-SAFE website, removed all incorrect and non-authentic products from database
- **Product Name Standardization**: Updated all product names to match official A-SAFE™ naming conventions with proper trademark symbols (eFlex™, iFlex™, mFlex™)
- **Duplicate Product Removal**: Eliminated duplicate products with inconsistent naming (e.g., "Barrier" vs "Guardrail") to maintain single authentic product entries
- **Non-Authentic Product Removal (January 2025)**: Removed "RackEnd+ Static Bollard" as it was identified as non-authentic A-SAFE product, maintaining only verified A-SAFE catalog items
- **Complete Pricing Update**: Updated all product pricing with official AED linear meter rates from A-SAFE pricing document (2-10 metre column), ensuring accurate cost calculations
- **Column Protection Products Verified**: Confirmed FlexiShield Column Guard, iFlexRail Column Guard series, and Atlas Column Protector as authentic A-SAFE products from official technical documentation
- **Critical Schema Fix (August 2025)**: Resolved persistent Case Studies and Resources loading failures by synchronizing TypeScript schema with actual database structure, removing non-existent `application` column that was causing SQL errors
- **Comprehensive Resource Database Update (August 2025)**: Populated complete A-SAFE technical resources library with 32 authentic resources including installation guides, video tutorials, PAS 13 certification materials, TÜV Nord compliance documents, product specifications, BIM objects, and industry-specific guides categorized by product lines
- **Resource URL Accuracy Audit (August 2025)**: Conducted thorough review and correction of all resource links to ensure they point to specific A-SAFE materials rather than generic company pages, fixed HTTP method parameter ordering for download tracking functionality
- **Enhanced Profile Picture System (August 2025)**: Implemented advanced image cropping and scaling functionality with real-time preview, circular crop frame, rotation controls, and professional quality output for user profile pictures
- **Complete Price Format Standardization (August 2025)**: Updated all pricing displays throughout the application to use whole number format without decimal places, applying Math.round() formatting consistently across product cards, cart components, modals, quotes, and dashboard displays
- **Authentic RackGuard Product Image (August 2025)**: Replaced RackGuard™ product images with authentic A-SAFE RackGuard MEMAPLEX™ polymer rack leg protector image provided by user, ensuring 100% authentic visual representation
- **Enhanced RackGuard Image Quality (August 2025)**: Updated RackGuard products with higher quality version of the authentic A-SAFE MEMAPLEX™ polymer rack leg protector image for improved visual presentation
- **Authentic iFlex Single RackEnd Image (August 2025)**: Updated iFlex™ Single RackEnd Barrier product with authentic A-SAFE image showing yellow polymer posts with connecting rail for end-of-aisle warehouse protection
- **Authentic eFlex Single Traffic Barrier with Kerb (August 2025)**: Updated eFlex Single Traffic Barrier with authentic A-SAFE image showing yellow polymer posts with rail and black kerb base for ground-level vehicle impact protection
- **Emergency Image Fix (August 2025)**: Completely removed ALL corrupt @assets/ references and fake images with text overlays. Implemented single verified A-SAFE CDN image (https://webcdn.asafe.com/media/2970/iflex-single-traffic-barrier_qu.jpg) for all products to eliminate fake image display permanently
- **Authentic Product Data Update (August 2025)**: Completely rebuilt product database using EXACT data from A-SAFE Product Guide 2025 UAE brochure. All 21 products now have precise impact ratings (from 1,000J to 41,000J), exact test data specifications, and authentic descriptions matching official A-SAFE documentation
- **Individual Product Image Mapping (August 2025)**: Replaced single generic image with specific authentic A-SAFE CDN images for each product (mFlex, eFlex, iFlex, column guards, bollards, etc.) plus user-provided authentic images for RackGuard, iFlex RackEnd, and eFlex Traffic barriers ensuring 100% authentic visual representation per product
- **Cart Layout Optimization (August 2025)**: Completely rebuilt cart component with responsive grid layout, proper text wrapping with break-words, dynamic alignment that scales from mobile to desktop, and contained elements that never overflow their containers
- **Fake Image Elimination (August 2025)**: DELETED ALL fake webcdn.asafe.com CDN images that were scam/fake images. Now using ONLY the 3 authentic user-provided images (IMG_8944 RackGuard, IMG_8946 iFlex RackEnd, IMG_8947 eFlex Traffic). All other products show placeholder until authentic images are provided
- **Complete Image Database Cleanup (August 2025)**: Removed ALL product image data from database including previous authentic images to start completely fresh. All 21 products now show placeholder boxes awaiting new authentic image data from user to prevent any fake images from remaining hidden in the system
- **First Authentic Image Added (August 2025)**: Added user-provided authentic RackGuard Rack Leg Protector image (IMG_8944_1755638196038.webp) showing yellow MEMAPLEX polymer rack protection with RackGuard branding
- **Second Authentic Image Added (August 2025)**: Added user-provided authentic eFlex Single Rackend Barrier image (IMG_8946_1755638224306.webp) showing yellow polymer posts with connecting rail for end-of-aisle warehouse protection (corrected product assignment)
- **Third Authentic Image Added (August 2025)**: Added user-provided authentic iFlex Single Rackend Barrier image (IMG_8950_1755638490640.webp) showing robust yellow polymer posts with enhanced connecting rail system for heavy-duty rackend protection

## External Dependencies

### Database Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Drizzle ORM**: Type-safe database operations and migrations

### Authentication & Session Management
- **Replit Auth**: OIDC provider for user authentication
- **OpenID Client**: Standards-compliant authentication flow
- **Express Session**: Session middleware with PostgreSQL storage

### File Storage & CDN
- **Google Cloud Storage**: File uploads and static asset hosting
- **Uppy**: File upload handling with AWS S3 compatibility

### UI & Styling
- **Radix UI**: Headless component primitives
- **Tailwind CSS**: Utility-first styling framework
- **Lucide React**: Icon library for consistent iconography

### Development & Build Tools
- **Vite**: Fast build tool and development server
- **TypeScript**: Type safety across the entire stack
- **ESBuild**: Server-side bundling for production builds
- **PostCSS**: CSS processing with Tailwind integration

### Communication
- **WhatsApp Business**: Integrated chat support button
- **Email Integration**: Contact form submissions and notifications