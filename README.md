<<<<<<< HEAD
# Content Hub Pro

Build a complete, production-quality frontend for a client-facing Content Management Portal.

IMPORTANT:

This frontend must be designed strictly according to the requirements below. Do not add unnecessary features that are outside the requirements. Do not make it look like Google Sheets. The website should feel like a premium, modern SaaS product for managing social/content operations.

TECH STACK:

- React

- JavaScript

- Tailwind CSS

- React Router

- Lucide React icons

- Use clean reusable components

- Use mock/local data for now

- Do NOT build the backend yet

- Keep the frontend architecture ready for connecting to a Google Apps Script REST API later

==================================================

CORE PRODUCT

==================================================

The product is a Content Management Portal.

Google Sheets will eventually be the source of truth.

Google Apps Script will eventually provide the API/business logic.

The website is the client-facing visual product.

The frontend must NOT resemble a spreadsheet.

The main purpose is:

1. View content overview

2. Manage/view content

3. Search and filter content

4. View upcoming content

5. View delayed content

6. Add content

7. View content in a right-side Peek Drawer

8. View content on a calendar

9. View a 7-day content plan

10. Track content status

==================================================

DESIGN DIRECTION

==================================================

Create a very clean, premium, minimal and professional SaaS dashboard.

The UI should feel:

- Elegant

- Modern

- Spacious

- Client-facing

- Professional

- Easy to scan

- Visually balanced

- Not crowded

- Not overly colorful

- Not childish

- Not template-looking

Use:

- White / very light neutral background

- Dark charcoal text

- One refined primary accent color such as indigo/violet

- Very subtle green/blue/orange/red status colors

- Soft borders

- Subtle shadows

- Rounded corners, but don't overuse excessive rounded cards

- Excellent typography hierarchy

- Plenty of whitespace

- Consistent spacing

- Clean icons

DO NOT:

- Use huge gradient hero banners

- Use unnecessary illustrations

- Use random charts

- Use fake analytics

- Use excessive glassmorphism

- Use excessive gradients

- Make every section look like a floating card

- Make the dashboard visually crowded

- Add features not requested by the client

The design should look like a real professional SaaS product, not an AI-generated template.

==================================================

APP LAYOUT

==================================================

Create a responsive application layout with:

LEFT SIDEBAR:

- Logo: Content Manager

- Small subtitle: Content Portal

Navigation:

- Dashboard

- Content

- Calendar

- Add Content

Keep sidebar simple and clean.

At the bottom:

- Settings

- Help / Support

- User profile section

TOP HEADER:

- Page title / breadcrumb

- Search content field

- Notification icon

- User avatar/name

- Role indicator

Make the sidebar responsive:

- Desktop: expanded sidebar

- Tablet/mobile: collapsible sidebar / mobile menu

==================================================

ROUTES

==================================================

Create these routes:

/dashboard

/content

/calendar

/add

Also create:

/login

The login page should be a clean Google-style authentication screen because authentication will eventually use Google OAuth.

For now, use a mock login interaction.

==================================================

1. DASHBOARD

==================================================

The dashboard must answer the client's questions within a few seconds.

Header:

"Good afternoon, Anjali"

Subtext:

"Here's what's happening with your content."

Primary action:

"+ Add Content"

KPI section:

Create exactly these five primary metrics:

1. Total

2. Done

3. In Progress

4. Pending

5. Delayed

Use example data:

Total: 24

Done: 10

In Progress: 4

Pending: 6

Delayed: 2

Each metric should have:

- small icon

- number

- label

- subtle supporting text

Do NOT create fake percentage analytics unless genuinely useful.

--------------------------------------------------

UPCOMING CONTENT

--------------------------------------------------

Create a main Upcoming Content section.

Columns:

Date

Content

Platform

Type

Status

Example content:

14 Aug | Selenium Interview Questions | Instagram | Carousel | In Progress

15 Aug | API Testing Questions | Instagram | Carousel | Pending

16 Aug | Automation Testing Tips | Instagram | Reel | Done

17 Aug | QA Career Tips | LinkedIn | Article | For Approval

Add:

"View all →"

IMPORTANT:

Every content row must be clickable.

When clicked, open the Content Peek Drawer from the RIGHT SIDE.

--------------------------------------------------

DELAYED CONTENT

--------------------------------------------------

Create a separate Delayed Content section.

Show content that requires attention.

Example:

QA Career Tips

12 Aug · LinkedIn

Delayed

Testing Fundamentals

13 Aug · Instagram

Delayed

Add:

"Review delayed content →"

Rows should also open the Peek Drawer.

--------------------------------------------------

7-DAY PLAN

--------------------------------------------------

The dashboard should also include a compact "Next 7 Days" content plan.

Use the planned date to show upcoming content for the next seven days.

Keep this section compact and visual.

Example:

14 Aug

Selenium Questions

15 Aug

API Questions

16 Aug

Automation Reel

17 Aug

QA Career Tips

Do NOT make this section huge.

==================================================

2. CONTENT PAGE

==================================================

Create a dedicated Content page.

Title:

"Content"

Subtitle:

"Manage and track all your content in one place."

Top controls:

Search content...

Filters:

- Platform

- Status

- Date

Platform options:

- Instagram

- LinkedIn

- Facebook

- YouTube

Content Type options:

- Static

- Carousel

- Reel

- Story

- Video

Status options:

- Pending

- In Progress

- For Approval

- Approved

- Done

- Delayed

- Cancelled

Main content table:

Columns:

Date

Content

Platform

Type

Status

Use clean table design.

Every row must be clickable and open the right-side Peek Drawer.

Add a clear "+ Add Content" button.

Implement functional:

- search

- platform filter

- status filter

- date filter

- reset filters

Use mock data but make all interactions work.

==================================================

3. CONTENT PEEK DRAWER

==================================================

This is VERY IMPORTANT.

Do NOT navigate to a separate detail page.

When a content item is clicked, open a right-side drawer.

Drawer title:

"Content Details"

Show:

Content

Platform

Type

Planned Date

Status

Creative Link

Published Link

Remarks

Last Updated

Example:

Content:

5 Selenium Interview Questions

Platform:

Instagram

Type:

Carousel

Planned Date:

14 Aug 2026

Status:

In Progress

Creative Link:

View Creative

Published Link:

View Published Post

Remarks:

Design in progress

Last Updated:

12 Aug 2026

Links should look like proper clickable links/buttons.

Drawer should have:

- close button

- clean spacing

- status badge

- edit button

- optional delete/cancel action

Make drawer smoothly animate from the right.

On mobile, convert it into a full-screen sheet.

==================================================

4. ADD CONTENT PAGE

==================================================

Create a professional Add Content form.

Title:

"Add Content"

Fields:

1. Content Title

   Text input

2. Platform

   Dropdown

3. Content Type

   Dropdown

4. Planned Date

   Date picker

5. Status

   Dropdown

6. Creative Link

   URL input

7. Published Link

   URL input

8. Remarks

   Textarea

Buttons:

Cancel

Create Content

Add proper validation.

After successful mock submission:

- show success toast

- add the content to local state

- redirect to Content page or Dashboard

- update dashboard metrics

Generate a mock ID format:

CNT-2026-001

Do NOT use spreadsheet row numbers as IDs.

==================================================

5. CALENDAR PAGE

==================================================

Create a clean calendar view based on Planned Date.

Include:

- Monthly calendar

- 7-day / weekly planner

Content should appear on the relevant planned dates.

Use status badges/colors.

Clicking a content item should open the same Peek Drawer.

Provide:

Previous month

Next month

Today

Keep calendar clean and easy to scan.

==================================================

6. STATUS SYSTEM

==================================================

Use these exact statuses:

Pending

In Progress

For Approval

Approved

Done

Delayed

Cancelled

Workflow:

Pending

→ In Progress

→ For Approval

→ Approved

→ Done

Alternative:

In Progress → Delayed

Any stage → Cancelled

Create reusable StatusBadge component.

Use subtle status colors:

Pending = amber

In Progress = blue

For Approval = purple

Approved = teal/blue-green

Done = green

Delayed = red/orange

Cancelled = gray

==================================================

7. AUTOMATIC DELAYED LOGIC

==================================================

Implement frontend mock logic:

Upcoming:

Planned Date is after today

Due Today:

Planned Date equals today

Delayed:

Planned Date is before today AND Status is not Done

For the mock frontend, calculate these states automatically where possible.

==================================================

8. RESPONSIVE DESIGN

==================================================

The entire application must be responsive.

Desktop:

- sidebar

- spacious dashboard

- tables

Tablet:

- compact sidebar

- responsive grids

Mobile:

- collapsible navigation

- stacked KPI cards

- horizontal/scrollable table where appropriate

- drawer becomes full-screen

- forms become single-column

Do not break the layout at smaller widths.

==================================================

9. COMPONENT ARCHITECTURE

==================================================

Create reusable components:

Layout

Sidebar

Header

KpiCard

UpcomingContent

DelayedContent

WeeklyPlan

ContentTable

ContentDrawer

ContentForm

Calendar

StatusBadge

FilterBar

SearchBar

Toast / notifications

Keep components modular.

Suggested structure:

src/

  components/

    Layout.jsx

    Sidebar.jsx

    Header.jsx

    KpiCard.jsx

    ContentTable.jsx

    ContentDrawer.jsx

    ContentForm.jsx

    Calendar.jsx

    StatusBadge.jsx

    FilterBar.jsx

    WeeklyPlan.jsx

  pages/

    Dashboard.jsx

    Content.jsx

    CalendarPage.jsx

    AddContent.jsx

    Login.jsx

  services/

    api.js

  data/

    mockData.js

==================================================

10. API-READY ARCHITECTURE

==================================================

Create a services/api.js file.

For now use mock/local data.

Prepare functions:

getDashboard()

getContent()

getContentById(id)

createContent(data)

updateContent(id, data)

getWeeklyPlan()

Do NOT put raw fetch calls inside components.

Later these functions will connect to Google Apps Script REST API.

==================================================

11. CLIENT ACCESS MODEL

==================================================

Design the frontend so that there can eventually be two roles:

Internal Team:

- Add content

- Edit content

- Update status

- Add links

- Manage content

Client:

- Read-only

- Dashboard

- Content

- Calendar

- Links

For now create a simple mock role system.

Show the current user's role in the header.

==================================================

12. DATA MODEL

==================================================

Use this content structure:

{

  id,

  createdDate,

  content,

  platform,

  type,

  plannedDate,

  status,

  creativeLink,

  publishedLink,

  remarks,

  lastUpdated

}

Use realistic mock content.

==================================================

13. IMPORTANT UX RULES

==================================================

The client should understand the dashboard immediately.

Priority hierarchy:

1. What content exists?

2. What is done?

3. What is currently being worked on?

4. What is pending?

5. What is delayed?

6. What content is coming next?

7. Quickly open any content and inspect details.

Do not bury important information.

Do not add analytics dashboards, social media publishing tools, AI generation, advanced notifications, complex approval systems, or advanced commenting because those are outside Version 1 scope.

==================================================

14. FINAL QUALITY REQUIREMENT

==================================================

Build the complete frontend in one pass.

The result must feel like a polished, production-ready SaaS dashboard.

Use realistic spacing, typography, hierarchy, hover states, focus states, transitions, loading states, empty states, and success/error states.

All buttons and navigation items should work.

No dead buttons.

No placeholder "Coming Soon" sections unless absolutely necessary.

No broken routes.

No console errors.

Make sure the dashboard, content page, drawer, add content form, filters, search, calendar, 7-day plan, status badges and mock authentication all work together.

Most importantly:

FOLLOW THE CLIENT REQUIREMENTS EXACTLY.

Do not redesign the product into something different.

The website should be clean, premium, minimal and client-friendly while remaining focused entirely on content management.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/36e35de0-bf13-4904-a50b-6f7b83bdb84f).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
=======
# Content-Management-System
>>>>>>> 8a0fd0f163822269dd68d527a5056fc950838a2c
