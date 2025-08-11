import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./client/index.html", "./client/src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        card: {
          DEFAULT: "var(--card)",
          foreground: "var(--card-foreground)",
        },
        popover: {
          DEFAULT: "var(--popover)",
          foreground: "var(--popover-foreground)",
        },
        primary: {
          DEFAULT: "var(--primary)",
          foreground: "var(--primary-foreground)",
        },
        secondary: {
          DEFAULT: "var(--secondary)",
          foreground: "var(--secondary-foreground)",
        },
        muted: {
          DEFAULT: "var(--muted)",
          foreground: "var(--muted-foreground)",
        },
        accent: {
          DEFAULT: "var(--accent)",
          foreground: "var(--accent-foreground)",
        },
        destructive: {
          DEFAULT: "var(--destructive)",
          foreground: "var(--destructive-foreground)",
        },
        border: "var(--border)",
        input: "var(--input)",
        ring: "var(--ring)",
        chart: {
          "1": "var(--chart-1)",
          "2": "var(--chart-2)",
          "3": "var(--chart-3)",
          "4": "var(--chart-4)",
          "5": "var(--chart-5)",
        },
        sidebar: {
          DEFAULT: "var(--sidebar-background)",
          foreground: "var(--sidebar-foreground)",
          primary: "var(--sidebar-primary)",
          "primary-foreground": "var(--sidebar-primary-foreground)",
          accent: "var(--sidebar-accent)",
          "accent-foreground": "var(--sidebar-accent-foreground)",
          border: "var(--sidebar-border)",
          ring: "var(--sidebar-ring)",
        },
        // Game-specific colors
        'game-primary': '#1A1A2E',
        'game-secondary': '#16213E',
        'game-accent': '#0F3460',
        'game-success': '#00D4AA',
        'game-danger': '#FF6B6B',
        'game-gold': '#FFD700',
        'game-neutral': {
          700: '#2A2A3E',
          600: '#3A3A4E',
          500: '#4A4A5E'
        }
      },
      fontFamily: {
        sans: ["var(--font-sans)"],
        serif: ["var(--font-serif)"],
        mono: ["var(--font-mono)"],
        inter: ['Inter', 'sans-serif'],
      },
      keyframes: {
        "accordion-down": {
          from: {
            height: "0",
          },
          to: {
            height: "var(--radix-accordion-content-height)",
          },
        },
        "accordion-up": {
          from: {
            height: "var(--radix-accordion-content-height)",
          },
          to: {
            height: "0",
          },
        },
        flip: {
          '0%': { transform: 'perspective(400px) rotateY(0deg)' },
          '50%': { transform: 'perspective(400px) rotateY(180deg)' },
          '100%': { transform: 'perspective(400px) rotateY(0deg)' }
        },
        flip3d: {
          '0%': { 
            transform: 'perspective(600px) rotateY(0deg) scale(1)',
            opacity: '1'
          },
          '25%': { 
            transform: 'perspective(600px) rotateY(90deg) scale(0.8)',
            opacity: '0.8'
          },
          '50%': { 
            transform: 'perspective(600px) rotateY(180deg) scale(0.9)',
            opacity: '0.9'
          },
          '75%': { 
            transform: 'perspective(600px) rotateY(270deg) scale(0.95)',
            opacity: '0.95'
          },
          '100%': { 
            transform: 'perspective(600px) rotateY(360deg) scale(1)',
            opacity: '1'
          }
        },
        glow: {
          'from': { boxShadow: '0 0 10px rgba(0, 212, 170, 0.3)' },
          'to': { boxShadow: '0 0 20px rgba(0, 212, 170, 0.8)' }
        },
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 10px rgba(15, 52, 96, 0.3)' },
          '50%': { boxShadow: '0 0 20px rgba(15, 52, 96, 0.8)' }
        }
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        flip: "flip 0.6s ease-in-out",
        flip3d: "flip3d 0.8s ease-in-out",
        glow: "glow 2s ease-in-out infinite alternate",
        'pulse-glow': 'pulse-glow 2s cubic-bezier(0.4, 0, 0.6, 1) infinite'
      },
      boxShadow: {
        'glow': '0 0 20px rgba(15, 52, 96, 0.6)',
        'glow-green': '0 0 20px rgba(0, 212, 170, 0.6)',
        'glow-red': '0 0 20px rgba(255, 107, 107, 0.6)',
        'tile': '0 4px 15px rgba(0, 0, 0, 0.3)',
        'tile-hover': '0 8px 25px rgba(15, 52, 96, 0.4)'
      }
    },
  },
  plugins: [require("tailwindcss-animate"), require("@tailwindcss/typography")],
} satisfies Config;
