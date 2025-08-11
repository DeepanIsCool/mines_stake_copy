# Mines Game - Cryptocurrency Betting Game

## Overview

This is a full-stack web application that implements a "Mines" betting game, similar to the classic Minesweeper but with cryptocurrency betting mechanics. Players place bets, select the number of mines on a 5x5 grid, and reveal tiles to win multipliers while avoiding mines. The application features a React frontend with a modern gaming UI and an Express.js backend that handles game logic, state management, and statistics tracking.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern component patterns
- **Build Tool**: Vite for fast development and optimized production builds
- **UI Framework**: Shadcn/ui components built on Radix UI primitives for accessible, customizable components
- **Styling**: Tailwind CSS with custom game-themed color variables and responsive design
- **State Management**: TanStack Query for server state management and caching, with local React state for game UI
- **Routing**: Wouter for lightweight client-side routing
- **Game Logic**: Client-side game utilities for multiplier calculations and input validation with server-side verification

### Backend Architecture
- **Framework**: Express.js with TypeScript for the REST API server
- **Database ORM**: Drizzle ORM for type-safe database operations and schema management
- **Session Storage**: In-memory storage with extensible interface for future database integration
- **Game Engine**: Server-authoritative game logic with secure random mine generation and multiplier calculations
- **API Design**: RESTful endpoints for game operations (start, reveal tile, cash out) with comprehensive error handling

### Data Storage Solutions
- **Primary Database**: PostgreSQL configured through Drizzle with Neon Database serverless connection
- **Schema Design**: Normalized tables for users, game history, and game statistics with JSONB fields for complex data
- **Development Storage**: In-memory storage implementation for rapid development and testing
- **Session Management**: Connect-pg-simple for PostgreSQL-backed session storage

### Authentication and Authorization
- **Session Management**: Express sessions with PostgreSQL store for persistence
- **User System**: Username/password authentication with secure password handling
- **Game Security**: Server-side validation of all game moves and bet amounts to prevent cheating

### External Dependencies
- **Database**: Neon Database (@neondatabase/serverless) for managed PostgreSQL hosting
- **UI Components**: Comprehensive Radix UI component library for accessibility and consistency
- **Development Tools**: Replit-specific plugins for hot reloading and error handling in development environment
- **Validation**: Zod for runtime type validation and schema generation
- **Date Handling**: date-fns for consistent date formatting and manipulation