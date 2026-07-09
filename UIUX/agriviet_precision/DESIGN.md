---
name: AgriViet Precision
colors:
  surface: '#f4faff'
  surface-dim: '#cfdce4'
  surface-bright: '#f4faff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#e9f6fd'
  surface-container: '#e3f0f8'
  surface-container-high: '#ddeaf2'
  surface-container-highest: '#d7e4ec'
  on-surface: '#111d23'
  on-surface-variant: '#404942'
  inverse-surface: '#263238'
  inverse-on-surface: '#e6f3fb'
  outline: '#707972'
  outline-variant: '#bfc9c0'
  surface-tint: '#296a4a'
  primary: '#00452a'
  on-primary: '#ffffff'
  primary-container: '#1b5e3f'
  on-primary-container: '#93d5ae'
  inverse-primary: '#93d5ae'
  secondary: '#75584d'
  on-secondary: '#ffffff'
  secondary-container: '#fed7ca'
  on-secondary-container: '#795c51'
  tertiary: '#6e2300'
  on-tertiary: '#ffffff'
  tertiary-container: '#953200'
  on-tertiary-container: '#ffb69c'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#aef1c8'
  primary-fixed-dim: '#93d5ae'
  on-primary-fixed: '#002112'
  on-primary-fixed-variant: '#085134'
  secondary-fixed: '#ffdbce'
  secondary-fixed-dim: '#e4beb2'
  on-secondary-fixed: '#2b160f'
  on-secondary-fixed-variant: '#5b4137'
  tertiary-fixed: '#ffdbcf'
  tertiary-fixed-dim: '#ffb59a'
  on-tertiary-fixed: '#380d00'
  on-tertiary-fixed-variant: '#802a00'
  background: '#f4faff'
  on-background: '#111d23'
  surface-variant: '#d7e4ec'
typography:
  display-lg:
    fontFamily: Be Vietnam Pro
    fontSize: 36px
    fontWeight: '800'
    lineHeight: 44px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Be Vietnam Pro
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
  headline-md:
    fontFamily: Be Vietnam Pro
    fontSize: 22px
    fontWeight: '700'
    lineHeight: 30px
  body-lg:
    fontFamily: Be Vietnam Pro
    fontSize: 18px
    fontWeight: '500'
    lineHeight: 28px
  body-md:
    fontFamily: Be Vietnam Pro
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-lg:
    fontFamily: Be Vietnam Pro
    fontSize: 14px
    fontWeight: '700'
    lineHeight: 20px
    letterSpacing: 0.05em
  headline-lg-mobile:
    fontFamily: Be Vietnam Pro
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 8px
  xs: 4px
  sm: 12px
  md: 20px
  lg: 32px
  xl: 48px
  container-margin: 20px
  gutter: 16px
---

## Brand & Style

The design system is engineered for the intersection of traditional agriculture and cutting-edge artificial intelligence. It serves a demographic that requires extreme clarity and high legibility, particularly in high-glare outdoor environments. The brand personality is **authoritative, resilient, and accessible**.

The visual style is a hybrid of **Modern Corporate** and **Tactile Utility**. It avoids the fragility of ultra-thin lines in favor of robust strokes and generous hit zones. The "Agriculture 4.0" aesthetic is achieved through technical data visualization combined with organic, grounded color palettes that resonate with the earth.

**Design Principles:**
- **Outdoor First:** High-contrast ratios and oversized elements for visibility under direct sunlight.
- **Rugged Precision:** Rounded corners suggest friendliness, while sharp, structured grids imply technical accuracy.
- **Functional Density:** Information is prioritized to reduce cognitive load, using clear hierarchy to guide older users through AI-powered workflows.

## Colors

The palette is rooted in the natural environment. The **Primary Forest Green** represents growth and success, acting as the main action color. **Earthy Brown** is used for secondary interactions and structural elements, grounding the interface.

A **Functional Orange** is introduced for alerts, disease detection, and critical warnings to ensure they are immediately distinguishable from the verdant primary palette. The background is a very slight "Mint-White" to reduce glare and eye strain compared to pure hex white.

**Contrast Requirements:** All text on primary backgrounds must maintain a minimum 7:1 contrast ratio to accommodate users with varying visual acuity.

## Typography

The design system utilizes **Be Vietnam Pro** for its excellent legibility in the Vietnamese language and its friendly yet professional character. 

To support older users, the minimum body size is set to **16px**, with **18px** preferred for instructional text. Headlines are intentionally heavy (`Bold` or `ExtraBold`) to anchor the page layout. Vertical rhythm is strictly enforced with a generous line height to prevent "text crowding," which can be difficult for aging eyes to track.

## Layout & Spacing

The layout follows a **Fluid Grid** model with a focus on mobile-first field usage. 

- **Mobile:** 4-column grid, 20px side margins, 16px gutters.
- **Desktop:** 12-column grid, centered container with a maximum width of 1200px.

Spacing follows an 8px base unit but incorporates "Safe Touch Zones." No interactive element should be smaller than **48x48px**, regardless of its visual size. Margin and padding are generous to create a sense of "Air" and "Clarity," preventing the UI from feeling cluttered even when displaying complex agricultural data.

## Elevation & Depth

This design system uses **Tonal Layering** supplemented by **Low-Contrast Outlines**. 

- **Surface Tiers:** Backgrounds use a light mint-grey. Secondary containers use pure white to pop forward.
- **Outlines:** Instead of heavy shadows which can wash out in sunlight, elements use a 1.5px solid border in a muted version of the primary or neutral color (`#E0E4E0`).
- **Active Elevation:** Only primary action buttons receive a soft, diffused shadow (12px blur, 10% opacity primary color) to indicate "pressability."
- **Depth:** Modal sheets and drawers use a 20% dark overlay to focus the user on critical AI analysis results.

## Shapes

The shape language is **Rounded**, using a consistent `0.5rem` (8px) corner radius for standard cards and inputs. 

- **Primary Buttons:** Use a larger `rounded-lg` (16px) or full pill-shape to distinguish them as the most important touch targets.
- **Data Containers:** Use `rounded-lg` to soften the technical nature of the data.
- **Icons:** Must be contained within rounded-square enclosures when used as primary navigation triggers, reinforcing the "rugged tool" metaphor.

## Components

### Buttons
- **Primary:** Solid Forest Green, white bold text, 56px height for mobile.
- **Secondary:** Earthy Brown outline (2px), bold brown text.
- **Tertiary/Ghost:** No border, primary green text, used for "Back" or "Cancel".

### Cards
- **Analysis Cards:** White background, 1.5px neutral border. These should feature a vertical accent bar on the left (Green for healthy, Orange for disease).
- **Selection Cards:** Used for crop types; large center-aligned icons with text underneath.

### Input Fields
- **Search/Data Entry:** 56px height, 16px font size, with distinct focus states using a 2px primary green border.
- **Checkboxes/Radios:** Oversized (24x24px) to ensure ease of selection for users with less precise motor control.

### Chips/Badges
- Used for status (e.g., "Scanning," "Diagnosed"). Use high-contrast fills: Light Green background with Dark Green text for positive status.

### Camera Interface
- The AI "Scanner" view must feature a high-contrast white-dashed viewfinder with clear "Capture" and "Flash" buttons placed at the bottom within thumb-reach.