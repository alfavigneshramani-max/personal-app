# Sai Menswear Client Diary Web App

A professional dashboard-style web application for Sai Menswear to manage client measurements with login security, voice input, tabs, and search functionality.

## Features

- Secure login system (admin@gmail.com / 1213)
- Dashboard with stats: Total Clients, Shirt Orders, Pant Orders
- Tabbed interface: Dashboard, Add Client, Clients
- Add detailed client info: Name, Phone, Shirt Measurements (Chest, Waist, Length, Shoulder, Sleeve, Custom Fields), Pant Measurements (Waist, Length, Inseam), Notes
- Custom field addition for shirt measurements
- Voice typing using microphone for each field (Chrome recommended)
- Real-time search by client name in Clients tab
- Attractive UI with Sai Menswear branding, Font Awesome icons, and responsive design
- Data stored locally in browser (localStorage)

## Usage

1. Open `index.html` in a modern web browser.
2. Login with email: admin@gmail.com and password: 1213.
3. Use tabs to navigate: Dashboard for overview, Add Client for new entries, Clients for search and view.
4. In Add Client, fill measurements and add custom fields if needed.
5. In Clients tab, search by name to view detailed client information.
6. Logout when done.

## Browser Support

- Voice input works best in Chrome and Chromium-based browsers.
- Fallback to manual typing if not supported.

## Files

- `index.html`: Main HTML with login, tabs, and interface
- `styles.css`: Professional CSS with dashboard styling and animations
- `script.js`: JavaScript for tabs, data management, voice recognition, search, and custom fields

## Security Note

This app uses basic localStorage for demo purposes. In production, implement server-side authentication and database storage.