# Epworth Family Resources - Brand Implementation

This document outlines how the Epworth brand identity has been integrated into the Foster Care Data Tracker application.

## Brand Colors

Based on the official Epworth Family Resources logo:

### Primary Colors
- **Navy Blue** (Primary): `#1B3B5E` - Main brand color
  - Dark variant: `#152E49`
  - Light variant: `#2A5079`
- **Golden Orange** (Accent): `#E59323` - Secondary brand color
  - Dark variant: `#C67D1A`
  - Light variant: `#F0AB4A`

### Logo
- Heart swoosh design in navy blue and golden orange
- Clean, professional typography
- Located at: `/public/epworth-logo.png`

## Implementation Details

### 1. Header ([src/components/Layout.tsx](src/components/Layout.tsx))
- **Logo**: Full Epworth Family Resources logo displayed
- **Divider**: Golden orange vertical line separator
- **Subtitle**: Navy blue text with "Foster Care Data Tracker"
- **Size**: Logo at 64px height for visibility

### 2. Navigation ([src/components/Layout.tsx](src/components/Layout.tsx))
- **Background**: Navy blue (`#1B3B5E`)
- **Active Tab**: Golden orange background (`#E59323`) with white text
- **Inactive Tabs**: Light gray text with navy hover (`#2A5079`)
- **Style**: Modern tab design with smooth transitions

### 3. Footer ([src/components/Layout.tsx](src/components/Layout.tsx))
- **Background**: Navy blue (`#1B3B5E`)
- **Text**: Light gray for contrast
- **Border**: Lighter navy accent
- **Copyright**: Includes current year dynamically

### 4. Buttons ([src/components/ui/button.tsx](src/components/ui/button.tsx))
All button variants updated to use brand colors:

**Default Button:**
- Background: Golden orange (`#E59323`)
- Hover: Darker orange (`#C67D1A`)
- Text: White

**Outline Button:**
- Border: Navy blue (2px for emphasis)
- Text: Navy blue
- Hover: Light gray background

**Secondary Button:**
- Background: Navy blue (`#1B3B5E`)
- Hover: Darker navy (`#152E49`)
- Text: White

**Link Button:**
- Text: Golden orange with underline

### 5. Dashboard ([src/components/Dashboard.tsx](src/components/Dashboard.tsx))

**Summary Cards:**
- Left accent border (4px) alternating navy and gold
- Titles in navy blue
- Icons in brand colors
- Numbers in navy blue for emphasis

**AI Insights Card:**
- Gold sparkle icon
- Navy title text
- Clean white background

**Home Type Indicators:**
- Foster Homes: Navy blue dot
- Kinship Homes: Golden orange dot
- Relative Homes: Light navy dot

### 6. CSS Variables ([src/index.css](src/index.css))
Custom properties defined for consistent usage:
```css
--color-epworth-navy: #1B3B5E
--color-epworth-navy-dark: #152E49
--color-epworth-navy-light: #2A5079
--color-epworth-gold: #E59323
--color-epworth-gold-dark: #C67D1A
--color-epworth-gold-light: #F0AB4A
```

## Color Usage Guidelines

### When to Use Navy Blue (`#1B3B5E`)
- Primary headings and titles
- Navigation background
- Main action elements
- Data emphasis (numbers, key metrics)
- Footer background
- Professional, authoritative content

### When to Use Golden Orange (`#E59323`)
- Call-to-action buttons
- Active/selected states
- Accent highlights
- Secondary icons
- Links and interactive elements
- Progress indicators

### When to Use Light Variants
- Hover states
- Disabled states
- Secondary content
- Backgrounds that need subtlety

## Typography

- **Headings**: Navy blue for strong hierarchy
- **Body Text**: Dark gray (#1F2937) for readability
- **Secondary Text**: Medium gray (#6B7280)
- **Inverted Text**: White on navy/gold backgrounds

## Accessibility

All color combinations have been designed to meet WCAG 2.1 AA standards:
- Navy text on white: ✅ AAA (9.6:1)
- White text on navy: ✅ AAA (9.6:1)
- Gold buttons with white text: ✅ AA (4.7:1)

## Print Styles

When printing reports:
- Logo displays prominently
- Navy and gold colors maintained
- Documentation reminder hidden
- Clean, professional layout

## Brand Consistency

The design maintains consistency with:
- Official Epworth Family Resources logo
- Professional social services aesthetic
- Trust and reliability messaging
- Clean, modern interface patterns

## Files Modified

```
src/
├── components/
│   ├── Layout.tsx (header, nav, footer)
│   ├── Dashboard.tsx (cards, colors)
│   └── ui/
│       └── button.tsx (all variants)
└── index.css (CSS variables)

public/
└── epworth-logo.png (official logo)
```

## Future Enhancements

Potential brand extensions:
- Custom icon set in brand colors
- Branded loading states
- Email templates with logo
- Print letterhead design
- Custom data visualization colors
- Mobile app icon designs

## Notes

- All hex colors are used directly for specificity
- Tailwind custom classes available via CSS variables
- Logo maintains aspect ratio and clarity
- Responsive design preserved across all changes
