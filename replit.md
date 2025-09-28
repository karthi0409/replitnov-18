# Restaurant Chatbot System

## Overview

A Flask-based restaurant ordering system with a comprehensive payment processing interface featuring multiple Indian payment methods including GPay, PhonePe, Paytm, UPI, Card, and Cash options. The application provides a complete restaurant experience with menu display, cart functionality, secure payment confirmation, order processing, and integration capabilities with Kitchen Display Systems (KDS). Built with modern web technologies including Flask, SQLAlchemy, and Bootstrap for a responsive user experience.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Backend Architecture
- **Framework**: Flask web application with modular route structure
- **Database**: SQLAlchemy ORM with SQLite as default database (configurable via DATABASE_URL environment variable)
- **Models**: Single Order model with JSON serialization for menu items and comprehensive order tracking
- **API Design**: RESTful endpoints for menu retrieval and order processing with JSON responses

### Frontend Architecture
- **Template Engine**: Jinja2 templates with base template inheritance
- **UI Framework**: Bootstrap 5 for responsive design and component styling
- **JavaScript**: Vanilla ES6 JavaScript with class-based application structure
- **Styling**: Custom CSS variables for consistent theming and branding

### Data Management
- **Menu System**: Static menu data structure in Python dictionaries with categories and items
- **Order Processing**: JSON-based item storage with quantity and price calculations
- **Payment System**: Multi-modal payment processing with GPay, PhonePe, Paytm, UPI, Card, and Cash support
- **Database Schema**: Enhanced order table with customer information, items JSON, payment method tracking, payment status, and KDS integration fields

### Security & Configuration
- **CORS**: Enabled for API endpoint access
- **Session Management**: Configurable secret key via environment variables
- **Proxy Support**: ProxyFix middleware for deployment behind reverse proxies
- **Environment Variables**: Database URL and session secret configuration

## External Dependencies

### Core Dependencies
- **Flask**: Web framework and application server
- **Flask-SQLAlchemy**: Database ORM and model management
- **Flask-CORS**: Cross-origin request handling
- **Werkzeug**: WSGI utilities and middleware

### Frontend Dependencies
- **Bootstrap 5**: CSS framework via CDN
- **Font Awesome 6**: Icon library via CDN
- **Google Fonts**: Poppins and Open Sans font families

### Potential Integrations
- **Kitchen Display System (KDS)**: Order forwarding capability with tracking fields
- **Database Backends**: Configurable database support (SQLite default, PostgreSQL ready)
- **External APIs**: Request library available for third-party service integration
- **Payment Gateways**: Ready for integration with real payment processors (currently simulated)

## Recent Changes (August 19, 2025)

### Payment System Implementation
- **Payment Methods Added**: GPay, PhonePe, Paytm, UPI, Credit/Debit Cards, and Cash on Delivery
- **Payment Flow**: Enhanced checkout process with payment method selection and confirmation modal
- **Database Updates**: Added payment_method and payment_status fields to Order model
- **UI Enhancements**: Custom payment method selection with brand-specific icons and animations
- **Success Feedback**: Improved order success modal with payment confirmation details and animated checkmark
- **Payment Validation**: Frontend validation for payment method selection before order processing